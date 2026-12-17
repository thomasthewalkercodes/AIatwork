// self-check.js – the interactive "How do you compare?" self-check.
//
// How it works
//   1. The questions are a normal form on the page (built from
//      src/_data/selfcheck.yaml). This script shows them one at a time.
//   2. Visitors who don't use AI skip the questions only AI users were asked,
//      and get the questions for non-users instead (data-non-users-only).
//   3. The result card compares each answer with the benchmark values from the
//      YAML file and picks an "AI-at-work type" (personas in the YAML file).
//   4. The same card is drawn once as a PNG on a canvas (1080 × 1920 px, the
//      size of an Instagram story), again only if the card colour changes. All
//      buttons below use this one image.
//   5. "Share card" attaches the PNG itself through the device's share menu
//      (Web Share API with files), so it lands in the post or message the
//      visitor starts there (LinkedIn, Instagram, WhatsApp, … – whatever the
//      device offers). Browsers that can't share files: the image is copied
//      (the button then says "Copied card" with a tick, until the card
//      changes) or else saved, with a note that it has to be added by hand. A website
//      can't attach an image to a post on another website. "Save image"
//      downloads it.
//
// Privacy: the card is made in the browser; nothing is stored on the device
// (no cookies, no localStorage).
//
// Statistics: GoatCounter (see base.njk) counts events, each one on its own and
// without anything that identifies the visitor:
//   "self-check-card"               someone got their card
//   "self-check-share"              someone pressed Share card
//   "self-check-donation/…"         someone pressed "Donate my card to science":
//                                   all their answers in one event, e.g.
//                                   self-check-donation/AI02-5/GA01_03-4/JS01_01-2/TR01_01-5
//                                   (question code - answer number, counted from
//                                   1 in the order of the scale in selfcheck.yaml;
//                                   several answers joined with +). The title
//                                   says the same in words.
// Answers are only sent with a donation. The events show up in the GoatCounter
// dashboard (and in its CSV export, one row each). Nothing is counted if the
// counter is switched off (site.yaml → goatcounter), blocked, or on the
// preview (localhost). Privacy text: privacy page.

(() => {
  const countEvent = (path, title) => window.goatcounter?.count?.({ path, title, event: true });

  const app = document.getElementById("self-check-app");
  const dataEl = document.getElementById("selfcheck-data");
  if (!app || !dataEl) return;

  const data = JSON.parse(dataEl.textContent);
  const itemsByCode = new Map([...data.profile, ...data.items].map((q) => [q.code, q]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shareUrl = app.dataset.shareUrl;
  const fileName = "my-ai-at-work-card.png";

  // Thresholds for the AI-at-work type (answer positions, counted from 0)
  const LOTS_FROM = 4;   // frequency scale: "Several times a week" or more often = uses AI a lot
  const UPBEAT_FROM = 3; // agree scale: "Rather agree" or more = upbeat

  // ---------------------------------------------------------------------------
  // Elements
  // ---------------------------------------------------------------------------
  const start = app.querySelector('[data-screen="start"]');
  const form = app.querySelector('[data-screen="quiz"]');
  const result = app.querySelector('[data-screen="result"]');
  const questions = [...form.querySelectorAll(".sc-question")];
  const hint = form.querySelector("[data-hint]");
  const nextButton = form.querySelector("[data-next]");
  const progressLabel = form.querySelector("[data-progress-label]");
  const progressFill = form.querySelector("[data-progress-fill]");
  const startButton = start.querySelector('[data-action="start"]');
  const shareButton = result.querySelector('[data-action="share"]');
  const downloadButton = result.querySelector('[data-action="download"]');
  const shareStatus = result.querySelector("[data-share-status]");
  const statList = result.querySelector("[data-stats]");
  const deck = result.querySelector(".sc-deck");

  let step = 0;          // position in the list of questions this visitor is asked
  let current = null;    // { persona, stats } of the last result
  let image = null;      // Promise of the PNG of the last result
  let imageBlob = null;  // the same PNG once it is ready

  // JavaScript works: swap the "needs JavaScript" note for the start button
  start.querySelector("[data-nojs]").hidden = true;
  startButton.hidden = false;

  // ---------------------------------------------------------------------------
  // Answers
  // ---------------------------------------------------------------------------
  const answerOf = (code) => {
    const value = code ? form.elements.namedItem(code)?.value : "";
    return value ? Number(value) : null;
  };
  const isNonUser = () => answerOf(data.result?.usageItem) === 0;

  // The questions this visitor is asked (AI users and non-users get different ones)
  const activeQuestions = () =>
    questions.filter((fs) => !((isNonUser() ? "usersOnly" : "nonUsersOnly") in fs.dataset));
  const isAnswered = (fs) => fs.querySelector("input:checked") !== null;

  // ---------------------------------------------------------------------------
  // Screens and steps
  // ---------------------------------------------------------------------------
  const showScreen = (screen) => {
    for (const s of [start, form, result]) s.hidden = s !== screen;
  };

  const renderStep = ({ focus = true } = {}) => {
    const active = activeQuestions();
    const question = active[step];
    for (const fs of questions) fs.hidden = fs !== question;
    progressLabel.textContent = `Question ${step + 1} of ${active.length}`;
    progressFill.style.width = `${((step + 1) / active.length) * 100}%`;
    nextButton.textContent = step === active.length - 1 ? "See my card" : "Next";
    hint.textContent = "";
    if (focus) question.querySelector(".sc-question__text").focus();
  };

  const startQuiz = () => {
    step = 0;
    showScreen(form);
    renderStep();
  };
  startButton.addEventListener("click", startQuiz);

  // Links like /self-check/#start (homepage, theme pages) go straight to question 1
  if (window.location.hash === "#start") startQuiz();

  // "Next" (also Enter on a selected answer)
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const active = activeQuestions();
    const question = active[step];
    if (!isAnswered(question)) {
      hint.textContent = "multiple" in question.dataset
        ? "Please choose at least one answer to continue."
        : "Please choose an answer to continue.";
      question.querySelector("input").focus();
      return;
    }
    if (step < active.length - 1) {
      step += 1;
      renderStep();
    } else {
      showResult();
    }
  });

  form.querySelector('[data-action="back"]').addEventListener("click", () => {
    if (step === 0) {
      showScreen(start);
      startButton.focus();
      return;
    }
    step -= 1;
    renderStep();
  });

  // Changing the first answer can change how many questions follow
  form.addEventListener("change", () => renderStep({ focus: false }));

  result.querySelector('[data-action="restart"]').addEventListener("click", () => {
    form.reset();
    result.classList.remove("is-revealed");
    calmPile();
    step = 0;
    showScreen(form);
    renderStep();
  });

  // ---------------------------------------------------------------------------
  // Result: comparison and AI-at-work type
  // ---------------------------------------------------------------------------
  const percent = (n) => `${Math.round(n)}%`;

  // Where the answer sits among everyone's answers (benchmark = % per answer)
  const compare = (item, answer) => {
    const dist = item.benchmark.distribution;
    const total = dist.reduce((a, b) => a + b, 0) || 1;
    const share = (from, to) => (dist.slice(from, to).reduce((a, b) => a + b, 0) / total) * 100;
    const below = share(0, answer);      // chose a lower answer
    const above = share(answer + 1);     // chose a higher answer
    const mean = dist.reduce((sum, v, i) => sum + v * i, 0) / total;
    const higher = below >= above;
    const steps = dist.length - 1;
    return {
      p: Math.round(higher ? below : above),
      template:
        (higher ? item.card?.more : item.card?.less) ||
        (higher ? "Higher than {p} of employees" : "Lower than {p} of employees"),
      you: answer / steps,
      avg: mean / steps,
      avgIndex: Math.round(mean),
    };
  };

  const buildStats = () =>
    activeQuestions()
      .map((fs) => itemsByCode.get(fs.dataset.code))
      .filter((item) => item?.benchmark?.distribution)
      .map((item) => {
        const answer = answerOf(item.code);
        const scale = data.scales[item.scale];
        const c = compare(item, answer);
        return {
          ...c,
          code: item.code,
          ends: data.scaleEnds?.[item.scale] || [scale[0], scale[scale.length - 1]],
          answerText: scale[answer],
          avgText: scale[c.avgIndex],
        };
      });

  const personaFor = () => {
    const use = answerOf(data.result?.usageItem);
    const outlook = answerOf(data.result?.outlookItem);
    const useKey = use === null ? "some" : use === 0 ? "none" : use >= LOTS_FROM ? "lots" : "some";
    const outlookKey = outlook === null || outlook >= UPBEAT_FROM ? "upbeat" : "wary";
    return data.personas?.[`${useKey}-${outlookKey}`] || { name: "My AI at work", text: "" };
  };

  // ---------------------------------------------------------------------------
  // Result: the card on the page
  // ---------------------------------------------------------------------------
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };

  const statItem = (s) => {
    const li = el("li", "sc-stat");
    const [before, after = ""] = s.template.split("{p}");
    const num = el("strong", "sc-stat__num", percent(s.p));
    num.dataset.value = s.p;
    const phrase = el("p", "sc-stat__phrase");
    phrase.append(before, num, after);

    const track = el("div", "sc-track");
    track.setAttribute("role", "img");
    track.setAttribute("aria-label", `My answer: ${s.answerText}. Average answer: about “${s.avgText}”.`);
    const line = el("span", "sc-track__line");
    const avg = el("span", "sc-track__dot sc-track__dot--avg");
    const you = el("span", "sc-track__dot sc-track__dot--you");
    avg.dataset.pos = s.avg;
    you.dataset.pos = s.you;
    line.append(avg, you);
    track.append(el("span", "sc-track__end", s.ends[0]), line, el("span", "sc-track__end", s.ends[1]));

    li.append(phrase, track);
    return li;
  };

  const placeDots = () => {
    for (const dot of statList.querySelectorAll(".sc-track__dot")) {
      dot.style.left = `${Number(dot.dataset.pos) * 100}%`;
    }
  };

  // Numbers count up from 0 while the rows fade in
  const countUp = () => {
    if (reduceMotion) return;
    const nums = [...statList.querySelectorAll(".sc-stat__num")];
    const t0 = performance.now() + 350;
    const duration = 900;
    const tick = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / duration));
      const eased = 1 - (1 - k) ** 3;
      for (const n of nums) n.textContent = percent(Number(n.dataset.value) * eased);
      if (k < 1) requestAnimationFrame(tick);
    };
    for (const n of nums) n.textContent = percent(0);
    requestAnimationFrame(tick);
  };

  const showResult = () => {
    countEvent("self-check-card", "Self-check: card shown");
    resetDonation();
    const persona = personaFor();
    const stats = buildStats();
    current = { persona, stats };

    for (const node of result.querySelectorAll("[data-persona-name]")) node.textContent = persona.name;
    for (const node of result.querySelectorAll("[data-persona-text]")) node.textContent = persona.text;
    statList.replaceChildren(...stats.map(statItem));

    // Only show "Dig deeper" links for the questions this visitor answered
    const asked = new Set(activeQuestions().map((fs) => fs.dataset.code));
    for (const li of result.querySelectorAll(".sc-links [data-code]")) li.hidden = !asked.has(li.dataset.code);

    shareStatus.textContent = "";

    result.classList.remove("is-revealed");
    calmPile();
    showScreen(result);
    result.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    result.querySelector("#sc-result-title").focus({ preventScroll: true });

    // Two frames later the card is on screen at its start position → animate in.
    // Once it has arrived, the pile can be clicked and fans out on hover.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        result.classList.add("is-revealed");
        placeDots();
        countUp();
        pileTimer = setTimeout(() => deck.classList.add("is-interactive"), REVEAL_MS);
      }),
    );

    // Prepare the image now, so "Share" can open the share menu right away
    prepareImage();
  };

  // ---------------------------------------------------------------------------
  // Card colours: a pile of cards, one per colour, like the homepage cards.
  // The front card is the result card; its colour is data-variant on the pile.
  // The two plain cards behind it show the next colours, in the order of the
  // tabs under the pile. Clicking the right half of the card sends it flying
  // off and brings the next colour to the front; the left half brings back the
  // previous colour (the last card flies in onto the front). The tabs do the
  // same. Places in the pile: data-place (0 = front, 1–2 behind it, "out" =
  // flying away); their look is in components.css, with the same timing as
  // the homepage cards (home-deck.js).
  // There is only one result card: during a move, a copy of it in the old
  // colour does the old card's part (flying off, or moving back) and is then
  // removed. The result card itself, already in the new colour, does the new
  // card's part. Each new result card starts in front, in coral.
  // ---------------------------------------------------------------------------
  const colourInputs = [...result.querySelectorAll('input[name="card-colour"]')];
  const variants = colourInputs.map((input) => input.value);
  const resultCard = deck.querySelector("[data-card]");
  const plainCards = [...deck.querySelectorAll(".sc-deck__card")];
  const FLY_OUT_MS = 450; // as on the homepage
  const MOVE_MS = 500;    // moving to another place in the pile (components.css)
  const REVEAL_MS = 900;  // the card and the pile arriving (components.css)
  let copy = null;        // the copy of the result card while a move runs
  let moveTimer = 0;
  let pileTimer = 0;

  const at = (place) => plainCards.find((card) => card.dataset.place === place);
  // To a new place (and colour) at once, without animation
  const jump = (card, place, variant) => {
    card.classList.add("is-jumping");
    card.dataset.place = place;
    if (variant) card.dataset.variant = variant;
    void card.offsetWidth;
    card.classList.remove("is-jumping");
  };

  // Copy of the result card as it looks now, in the given colour, lying right
  // on top of it. Only for the eye: hidden from screen readers, not clickable.
  const copyOfCard = (variant) => {
    const node = resultCard.cloneNode(true);
    for (const name of ["data-stats", "data-persona-name", "data-persona-text"]) {
      for (const el of node.querySelectorAll(`[${name}]`)) el.removeAttribute(name);
    }
    node.removeAttribute("data-card");
    node.removeAttribute("aria-label");
    node.setAttribute("aria-hidden", "true");
    node.inert = true;
    node.classList.add("is-copy");
    node.dataset.variant = variant;
    for (const dot of node.querySelectorAll(".sc-track__dot")) dot.style.left = `${Number(dot.dataset.pos) * 100}%`;
    resultCard.after(node);
    return node;
  };

  // Everything in its place at once: the result card in front, the other
  // colours behind it in order. Also ends a running move.
  const settle = () => {
    clearTimeout(moveTimer);
    copy?.remove();
    copy = null;
    const i = variants.indexOf(deck.dataset.variant);
    jump(resultCard, "0");
    plainCards.forEach((card, k) => jump(card, String(k + 1), variants[(i + 1 + k) % variants.length]));
  };

  // Before a new card appears: coral in front, no hover or clicks yet
  function calmPile() {
    clearTimeout(pileTimer);
    deck.classList.remove("is-interactive");
    deck.dataset.variant = variants[0];
    for (const input of colourInputs) input.checked = input.value === variants[0];
    settle();
  }

  const showVariant = (variant) => {
    if (copy) settle(); // a move is still running: finish it at once
    const old = deck.dataset.variant;
    if (variant === old) return;
    deck.dataset.variant = variant; // the result card and the saved image take the new colour
    for (const input of colourInputs) input.checked = input.value === variant;
    shareStatus.textContent = "";
    if (current) prepareImage();

    // No animation (reduced motion, or the card hasn't arrived yet): all at once
    if (reduceMotion || !deck.classList.contains("is-interactive")) {
      settle();
      return;
    }

    const forward = variants[(variants.indexOf(old) + 1) % variants.length] === variant;
    const one = at("1");
    const two = at("2");
    copy = copyOfCard(old); // the old card, exactly where it was
    if (forward) {
      // Next: the old card flies off and the next one comes forward. The
      // result card takes the next card's place; that plain card waits hidden
      // and then simply appears at the end of the pile, in the old colour
      // (without sliding in).
      jump(resultCard, "1");
      jump(one, "out", old);
      copy.dataset.place = "out";
      resultCard.dataset.place = "0";
      two.dataset.place = "1";
      moveTimer = setTimeout(() => {
        copy.remove();
        copy = null;
        jump(one, "2");
      }, FLY_OUT_MS);
    } else {
      // Previous: the last card flies in onto the front and the old card moves
      // back. The result card does the flying in; the last plain card waits
      // hidden and then takes the old card's place, in the old colour.
      jump(resultCard, "out");
      jump(two, "out", old);
      resultCard.dataset.place = "0";
      copy.dataset.place = "1";
      one.dataset.place = "2";
      moveTimer = setTimeout(() => {
        copy.remove();
        copy = null;
        jump(two, "1");
      }, MOVE_MS);
    }
  };

  for (const input of colourInputs) input.addEventListener("change", () => showVariant(input.value));

  // Click the result card (in front): left half = previous colour, right half = next
  deck.addEventListener("click", (event) => {
    if (!deck.classList.contains("is-interactive") || copy) return;
    if (event.target.closest("[data-place]") !== resultCard) return;
    const box = resultCard.getBoundingClientRect();
    const step = event.clientX < box.left + box.width / 2 ? -1 : 1;
    const i = variants.indexOf(deck.dataset.variant);
    showVariant(variants[(i + step + variants.length) % variants.length]);
  });

  // ---------------------------------------------------------------------------
  // Result: the same card as an image (canvas)
  // Sizes are in U = 1 % of the card width, matching the cqi units in the CSS.
  // ---------------------------------------------------------------------------
  const W = 1080;
  const H = 1920;
  const U = W / 100;

  const roundRect = (ctx, x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const wrap = (ctx, text, maxWidth) => {
    const lines = [];
    let line = "";
    for (const word of text.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  const renderImage = async ({ persona, stats }) => {
    const card = result.querySelector("[data-card]");
    const font = getComputedStyle(card).fontFamily;
    // Colours of the chosen card: data-variant on the pile (see .sc-deck in
    // components.css). Read from the pile, as the card itself keeps its old
    // colour while it moves.
    const colours = getComputedStyle(deck);
    const token = (name, fallback) => colours.getPropertyValue(name).trim() || fallback;
    const bg = token("--card-bg", "#b8322a");
    const ink = token("--card-ink", "#ffffff");
    const me = token("--card-me", "#fff7f0");
    const meInk = token("--card-me-ink", "#962520");
    const avgColour = token("--card-avg", "#ffffff");
    const ringColour = token("--card-ring", "#ffffff");
    const lineColour = token("--card-line", "rgba(255, 255, 255, 0.35)");
    const logoColour = token("--card-logo", "none"); // none = the white logo files as they are

    if (document.fonts) {
      await Promise.all([400, 700, 800].map((w) => document.fonts.load(`${w} ${4 * U}px ${font}`)));
    }

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const pad = 12 * U;   // same as the padding of .sc-card in the CSS
    const inner = W - 2 * pad;
    const canSpace = "letterSpacing" in ctx;

    const setFont = (weight, size, spaced = false) => {
      ctx.font = `${weight} ${size * U}px ${font}`;
      if (canSpace) ctx.letterSpacing = spaced ? "0.06em" : "0px";
    };
    const dot = (x, y, r, fill) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
    };
    // A logo in the card's logo colour (white files, black on the light red card)
    const inLogoColour = (img, w, h) => {
      if (logoColour === "none") return img;
      const tinted = document.createElement("canvas");
      tinted.width = Math.ceil(w);
      tinted.height = Math.ceil(h);
      const t = tinted.getContext("2d");
      t.drawImage(img, 0, 0, tinted.width, tinted.height);
      t.globalCompositeOperation = "source-in";
      t.fillStyle = logoColour;
      t.fillRect(0, 0, tinted.width, tinted.height);
      return tinted;
    };

    // Background + rings (same geometry as the SVG on the card)
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const ringsW = 78 * U;
    const s = ringsW / 400;
    const rx = W + 22 * U - ringsW;
    const ry = -24 * U;
    [
      [200, 195, 0.08],
      [230, 150, 0.12],
      [260, 105, 0.18],
    ].forEach(([cy, r, alpha]) => {
      ctx.globalAlpha = alpha;
      dot(rx + 200 * s, ry + cy * s, r * s, ringColour);
    });
    ctx.globalAlpha = 1;
    dot(rx + 200 * s, ry + 290 * s, 60 * s, me);
    ctx.fillStyle = meInk;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `800 ${22 * s}px ${font}`;
    ctx.fillText("You", rx + 200 * s, ry + 297 * s);
    ctx.textAlign = "left";

    // Official logo (same file and position as on the card: 58 U wide,
    // shifted by the file's built-in margin of 4.1 % left and 9.9 % top)
    const logo = card.querySelector(".sc-card__logo");
    const logoW = 58 * U;
    const logoH = (logoW * 293) / 726;
    const logoY = pad - 0.099 * logoH;
    try {
      await logo.decode();
      ctx.drawImage(inLogoColour(logo, logoW, logoH), pad - 0.0413 * logoW, logoY, logoW, logoH);
    } catch {
      // logo couldn't be loaded: the card still works without it
    }

    // Kicker
    ctx.fillStyle = ink;
    ctx.textBaseline = "top";
    ctx.globalAlpha = 0.85;
    setFont(700, 2.6, true);
    let y = logoY + logoH;
    ctx.fillText(card.querySelector(".sc-card__kicker").textContent.toUpperCase(), pad, y);
    ctx.globalAlpha = 1;

    // Dashed label "Fictional type …"
    y += 2.6 * 1.4 * U + 5 * U;
    setFont(700, 2.9);
    const label = card.querySelector(".sc-card__label").textContent.trim();
    const labelW = ctx.measureText(label).width + 5.4 * U;  // padding 2 × 2.2 + border 2 × 0.5
    const labelH = 2.9 * 1.4 * U + 2.6 * U;                 // padding 2 × 0.8 + border 2 × 0.5
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.5 * U;
    ctx.setLineDash([1.5 * U, 1 * U]);
    roundRect(ctx, pad + 0.25 * U, y + 0.25 * U, labelW - 0.5 * U, labelH - 0.5 * U, (labelH - 0.5 * U) / 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textBaseline = "middle";
    ctx.fillText(label, pad + 2.7 * U, y + labelH / 2);
    ctx.textBaseline = "top";

    // AI-at-work type
    y += labelH + 1.5 * U;
    setFont(800, 9);
    for (const line of wrap(ctx, persona.name, inner)) {
      ctx.fillText(line, pad, y);
      y += 9 * 1.02 * U;
    }
    y += 2 * U;
    setFont(400, 3.6);
    for (const line of wrap(ctx, persona.text, inner)) {
      ctx.fillText(line, pad, y);
      y += 3.6 * 1.35 * U;
    }

    // Footer (from the bottom up): UZH and UZH.ai Hub logos left, website right
    const whoEnd = y; // end of the type's description
    const footH = 3.8 * 1.2 * U + 2 * 1.2 * U; // website pill: text + padding (CSS .sc-card__site)
    const footY = H - pad - footH / 2; // vertical middle of the footer line
    let fx = pad;
    for (const [selector, height, gapAfter] of [[".sc-card__uzh", 7, 4], [".sc-card__hub", 6.2, 0]]) {
      const img = card.querySelector(selector);
      try {
        await img.decode();
        const h = height * U;
        const w = (h * img.naturalWidth) / img.naturalHeight;
        ctx.drawImage(inLogoColour(img, w, h), fx, footY - h / 2, w, h);
        fx += w + gapAfter * U;
      } catch {
        // logo couldn't be loaded: leave it out
      }
    }
    ctx.textBaseline = "middle";
    setFont(800, 3.8);
    const site = card.querySelector(".sc-card__site").textContent.trim();
    const siteW = ctx.measureText(site).width + 6 * U;
    roundRect(ctx, W - pad - siteW, footY - footH / 2, siteW, footH, footH / 2);
    ctx.fillStyle = me;
    ctx.fill();
    ctx.fillStyle = meInk;
    ctx.fillText(site, W - pad - siteW + 3 * U, footY);

    // Stats: the free space is shared between above the stats and above the
    // footer, like the two margin-top: auto in the CSS (at least 6 U and 4 U)
    const rowH = 3.7 * 1.25 * 1.2 * U + 1.6 * U + 3.4 * U;
    const gap = 2.4 * U;
    const legendH = 2.4 * 1.4 * U + 3 * U;
    const statsH = legendH + stats.length * rowH + (stats.length - 1) * gap;
    const free = Math.max(0, H - pad - footH - 4 * U - statsH - 6 * U - whoEnd);
    y = whoEnd + 6 * U + free / 2;

    // Legend
    setFont(700, 2.4);
    const legendY = y + 1.2 * U;
    dot(pad + 1.2 * U, legendY, 1.2 * U, me);
    let x = pad + 2.4 * U + 1.5 * U;
    ctx.fillStyle = ink;
    ctx.fillText("Me", x, legendY);
    x += ctx.measureText("Me").width + 1.5 * U + 2 * U;
    ctx.strokeStyle = avgColour;
    ctx.lineWidth = 0.5 * U;
    ctx.beginPath();
    ctx.arc(x + 1.2 * U, legendY, 0.95 * U, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillText("Average in Switzerland", x + 2.4 * U + 1.5 * U, legendY);
    y += legendH;

    for (const st of stats) {
      // Sentence with a bigger number (shrinks to fit if needed)
      ctx.fillStyle = ink;
      const [before, after = ""] = st.template.split("{p}");
      const num = percent(st.p);
      let size = 3.7;
      const measure = () => {
        setFont(700, size);
        const a = ctx.measureText(before).width + ctx.measureText(after).width;
        setFont(800, size * 1.25);
        return a + ctx.measureText(num).width;
      };
      while (measure() > inner && size > 2.6) size -= 0.1;
      const base = y + size * 1.25 * 1.2 * U * 0.8;
      ctx.textBaseline = "alphabetic";
      let px = pad;
      setFont(700, size);
      ctx.fillText(before, px, base);
      px += ctx.measureText(before).width;
      setFont(800, size * 1.25);
      ctx.fillText(num, px, base);
      px += ctx.measureText(num).width;
      setFont(700, size);
      ctx.fillText(after, px, base);
      y += 3.7 * 1.25 * 1.2 * U + 1.6 * U;

      // Track with "me" and "average" markers
      const ty = y + 1.7 * U;
      ctx.textBaseline = "middle";
      ctx.globalAlpha = 0.85;
      setFont(400, 2.2);
      ctx.fillText(st.ends[0], pad, ty);
      const leftW = ctx.measureText(st.ends[0]).width;
      const rightW = ctx.measureText(st.ends[1]).width;
      ctx.textAlign = "right";
      ctx.fillText(st.ends[1], W - pad, ty);
      ctx.textAlign = "left";
      ctx.globalAlpha = 1;
      const x0 = pad + leftW + 3.2 * U;
      const x1 = W - pad - rightW - 3.2 * U;
      ctx.fillStyle = lineColour;
      roundRect(ctx, x0, ty - 0.3 * U, x1 - x0, 0.6 * U, 0.3 * U);
      ctx.fill();
      const avgX = x0 + st.avg * (x1 - x0);
      dot(avgX, ty, 1.3 * U, avgColour);
      dot(avgX, ty, 0.75 * U, bg);
      const youX = x0 + st.you * (x1 - x0);
      dot(youX, ty, 1.7 * U + 0.55 * U, bg);
      dot(youX, ty, 1.7 * U, me);

      y += 3.4 * U + gap;
    }

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  };

  // ---------------------------------------------------------------------------
  // Share, save, copy
  // ---------------------------------------------------------------------------
  function shareText(persona) {
    return `My AI-at-work type: ${persona.name}. How do you compare? ${shareUrl}`;
  }

  // Draws the PNG once; `image` is the Promise, `imageBlob` the finished file
  function prepareImage() {
    showCopied(false); // a new card hasn't been copied yet
    imageBlob = null;
    const promise = renderImage(current).then((blob) => {
      if (!blob) throw new Error("The image couldn't be created.");
      if (image === promise) imageBlob = blob;
      return blob;
    });
    promise.catch(() => {}); // errors are reported when a button is used
    image = promise;
  }

  // "Share card" ↔ "Copied card" with a tick (after Share copied the card instead)
  function showCopied(copied) {
    shareButton.querySelector("[data-share-tick]").toggleAttribute("hidden", !copied);
    shareButton.querySelector("[data-share-label]").textContent = copied ? "Copied card" : "Share card";
  }

  const toFile = (blob) => new File([blob], fileName, { type: "image/png" });
  const say = (text) => {
    shareStatus.textContent = text;
  };

  // What this browser can do
  const canShareFiles = (() => {
    try {
      return !!navigator.canShare?.({ files: [new File([""], fileName, { type: "image/png" })] });
    } catch {
      return false;
    }
  })();
  const canCopyImage = !!(navigator.clipboard?.write && window.ClipboardItem);
  let copyRefused = false; // set once the browser refuses to copy an image

  // The finished PNG. If it is still being drawn, the button shows a spinner.
  const getImage = async (button) => {
    if (imageBlob) return imageBlob;
    button.setAttribute("aria-busy", "true");
    say("Preparing your image …");
    try {
      return await image;
    } finally {
      button.removeAttribute("aria-busy");
    }
  };

  const saveImage = async (button, done = "Image saved. Look for it in your downloads.") => {
    try {
      const blob = await getImage(button);
      const url = URL.createObjectURL(blob);
      const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      say(done);
      return true;
    } catch {
      say("Sorry, the image couldn't be created in this browser.");
      return false;
    }
  };

  // The clipboard gets the image (or the promise of it) right away, while the
  // click still counts as the visitor's action – some browsers require that
  // quiet = don't report a failure (Share then saves the image instead)
  const copyImage = async (button, done = "Image copied. Paste it into your post or message (Ctrl+V, or ⌘V on a Mac).", quiet = false) => {
    const ready = !!imageBlob;
    if (!ready) {
      button.setAttribute("aria-busy", "true");
      say("Preparing your image …");
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": imageBlob || image })]);
      say(done);
      return true;
    } catch (error) {
      // Some browsers (e.g. those built into other apps) refuse to copy images:
      // don't try again there
      if (error?.name === "NotAllowedError") copyRefused = true;
      if (!quiet) {
        say(error?.name === "NotAllowedError"
          ? "Your browser didn't allow copying the image. Use “Save image” instead."
          : "Copying didn't work in this browser. Use “Save image” instead.");
      }
      return false;
    } finally {
      if (!ready) button.removeAttribute("aria-busy");
    }
  };

  // Without file sharing: copy the image (or, if that's not possible or not
  // allowed, save it) and say what to do
  const shareByHand = async (button) => {
    const note = "Your browser can't attach the image to a post directly.";
    if (canCopyImage && !copyRefused) {
      const copied = await copyImage(button, `${note} It's copied instead: paste it into your post or message (Ctrl+V, or ⌘V on a Mac).`, true);
      if (copied) {
        showCopied(true);
        return true;
      }
    }
    return saveImage(button, `${note} It's saved to your downloads instead: add it to your post by hand.`);
  };

  // Opens the share menu with the PNG itself as a file (not a link)
  const shareImage = async (button) => {
    if (!canShareFiles) return shareByHand(button);
    let data;
    try {
      // No waiting if the image is ready: the share menu must open straight from the click
      const blob = imageBlob || (await getImage(button));
      data = { files: [toFile(blob)], title: "My AI at work", text: shareText(current.persona) };
    } catch {
      say("Sorry, the image couldn't be created in this browser.");
      return;
    }
    // e.g. the file is too big for this device's share menu
    if (!navigator.canShare(data)) return shareByHand(button);
    say("");
    try {
      await navigator.share(data);
      say("Done. Finish your post or message in the app you chose.");
    } catch (error) {
      if (error.name === "AbortError") say("Sharing cancelled.");
      else if (error.name === "NotAllowedError") say("Your browser didn't allow sharing just now. Try again, or use “Save image”.");
      else say("Sharing didn't work. Use “Save image” instead.");
    }
  };

  shareButton.addEventListener("click", () => {
    countEvent("self-check-share", "Self-check: Share card pressed");
    shareImage(shareButton);
  });
  downloadButton.addEventListener("click", () => saveImage(downloadButton));

  // ---------------------------------------------------------------------------
  // Donate my card to science: only now are the answers sent (one event with
  // all of them, see "Statistics" at the top). Hearts pop out of the button,
  // it then says "Donated" with a tick, and the small print under it makes
  // way for a thank-you. If the answers couldn't be sent (e.g. an ad blocker),
  // it thanks for the intention and says so; the button can be pressed again.
  // Once per result; "Start again" gives a new one. Pressing "Donated" again
  // only plays the hearts again (nothing is sent, the button stays). The button is only on the
  // page when GoatCounter is switched on (site.yaml → goatcounter).
  // ---------------------------------------------------------------------------
  const donateButton = result.querySelector('[data-action="donate"]');
  const donateNote = result.querySelector("[data-donate-note]");
  const donateStatus = result.querySelector("[data-donate-status]");
  let donated = false;
  let sending = false;

  function showDonated(done) {
    if (!donateButton) return;
    donateButton.querySelector("[data-donate-heart]").toggleAttribute("hidden", done);
    donateButton.querySelector("[data-donate-tick]").toggleAttribute("hidden", !done);
    donateButton.querySelector("[data-donate-label]").textContent = done ? "Donated" : "Donate my card to science";
    if (done) donateButton.setAttribute("aria-disabled", "true");
    else donateButton.removeAttribute("aria-disabled");
  }

  function resetDonation() {
    donated = false;
    showDonated(false);
    if (donateNote) donateNote.hidden = false;
    if (donateStatus) donateStatus.textContent = "";
  }

  // The answers this visitor gave: code - answer number(s), counted from 1
  const donation = () => {
    const parts = activeQuestions().map((fs) => {
      const item = itemsByCode.get(fs.dataset.code);
      const scale = data.scales[item?.scale] || [];
      const picked = [...fs.querySelectorAll("input:checked")].map((input) => Number(input.value));
      return {
        path: `${fs.dataset.code}-${picked.map((n) => n + 1).join("+")}`,
        title: `${item?.construct || fs.dataset.code}: ${picked.map((n) => scale[n]).join(" + ")}`,
      };
    });
    return {
      path: `self-check-donation/${parts.map((p) => p.path).join("/")}`,
      title: `Self-check donation: ${parts.map((p) => p.title).join("; ")}`,
    };
  };

  // A few hearts pop out of the button (not for visitors who turn off animations)
  const celebrate = () => {
    donateButton.classList.remove("is-popping");
    void donateButton.offsetWidth;
    donateButton.classList.add("is-popping");
    if (reduceMotion) return;
    const heart = donateButton.querySelector("[data-donate-heart]");
    const count = 12;
    for (let i = 0; i < count; i++) {
      const pop = heart.cloneNode(true);
      pop.removeAttribute("data-donate-heart");
      pop.removeAttribute("hidden");
      pop.classList.add("sc-heart");
      const angle = ((i + Math.random() * 0.6) / count) * 2 * Math.PI;
      const distance = 55 + Math.random() * 35;
      pop.style.setProperty("--dx", `${Math.round(Math.cos(angle) * distance * 1.4)}px`);
      pop.style.setProperty("--dy", `${Math.round(Math.sin(angle) * distance - 15)}px`);
      pop.style.setProperty("--delay", `${Math.round(Math.random() * 120)}ms`);
      pop.addEventListener("animationend", () => pop.remove());
      donateButton.parentElement.append(pop);
    }
  };

  // Sends the donation to GoatCounter (to the address its script builds) and
  // tells whether that worked – GoatCounter's own count() can't, so a blocked
  // donation would go unnoticed. false = its script didn't load, or the
  // request was blocked (e.g. an ad blocker) or there is no connection.
  // GoatCounter never counts on the preview (localhost): nothing is sent there.
  const sendDonation = async ({ path, title }) => {
    const gc = window.goatcounter;
    if (typeof gc?.count !== "function" || typeof gc.url !== "function") return false;
    if (gc.filter?.()) return true;
    try {
      await fetch(gc.url({ path, title, event: true }), { method: "POST", mode: "no-cors", keepalive: true, credentials: "omit" });
      return true;
    } catch {
      return false;
    }
  };

  donateButton?.addEventListener("click", async () => {
    if (donated) {
      celebrate();
      return;
    }
    if (sending) return;
    sending = true;
    donateButton.setAttribute("aria-busy", "true");
    const sent = await sendDonation(donation());
    donateButton.removeAttribute("aria-busy");
    sending = false;
    donateNote.hidden = true;
    if (!sent) {
      donateStatus.textContent = "Thank you for your intention! Sadly, something blocked saving your answers, for example an ad blocker.";
      return;
    }
    donated = true;
    showDonated(true);
    donateStatus.textContent = "Thank you for contributing to research! Participants are a cornerstone of psychological research.";
    celebrate();
  });
})();
