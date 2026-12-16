// home-deck.js – the pile of cards next to the homepage title.
//
// Clicking the right half of the front card (or the "Next card" button) sends
// it flying off and puts it at the back of the pile; the next card comes to the
// front. Clicking the left half brings back the previous card: the last card
// of the pile flies in onto the front. The faint arrows at the sides (on hover)
// do the same. Each card has a place in the pile in data-pos (0 = front,
// "out" = flying away); the look of each place is defined in
// src/assets/css/themes/warm.css.
// Without JavaScript the first card simply stays in front.

(() => {
  const deck = document.querySelector("[data-deck]");
  if (!deck) return;

  const pile = deck.querySelector("[data-deck-cards]");
  const cards = [...pile.querySelectorAll(".wm-deck__card")];
  const dots = [...deck.querySelectorAll(".wm-deck__dots span")];
  const status = deck.querySelector("[data-deck-status]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FLY_OUT_MS = 450;

  let order = [...cards]; // order[0] is the front card
  let busy = false;

  const update = () => {
    const shown = cards.indexOf(order[0]);
    dots.forEach((dot, i) => dot.classList.toggle("is-active", i === shown));
    const title = order[0].querySelector(".wm-deck__title").textContent;
    status.textContent = `Card ${shown + 1} of ${cards.length}: ${title}`;
  };

  const next = () => {
    if (busy) return;
    const front = order.shift();
    order.push(front);
    order.forEach((card, i) => {
      if (card !== front) card.dataset.pos = String(i);
    });
    update();
    if (reduceMotion) {
      front.dataset.pos = String(order.length - 1);
      return;
    }
    busy = true;
    front.dataset.pos = "out";
    setTimeout(() => {
      front.dataset.pos = String(order.length - 1);
      busy = false;
    }, FLY_OUT_MS);
  };

  const prev = () => {
    if (busy) return;
    const back = order.pop();
    order.unshift(back);
    order.forEach((card, i) => {
      if (card !== back) card.dataset.pos = String(i);
    });
    update();
    if (reduceMotion) {
      back.dataset.pos = "0";
      return;
    }
    busy = true;
    // Jump (without animation) to where cards fly off to, then fly in from there
    back.classList.add("is-jumping");
    back.dataset.pos = "out";
    void back.offsetWidth;
    back.classList.remove("is-jumping");
    back.dataset.pos = "0";
    setTimeout(() => {
      busy = false;
    }, FLY_OUT_MS);
  };

  // Click the arrows, or the front card – except its links and buttons:
  // left half = previous card, right half = next card
  pile.addEventListener("click", (event) => {
    const arrow = event.target.closest("[data-deck-arrow]");
    if (arrow) {
      if (arrow.dataset.deckArrow === "prev") prev();
      else next();
      return;
    }
    if (event.target.closest("a, button")) return;
    const front = event.target.closest('.wm-deck__card[data-pos="0"]');
    if (!front) return;
    const box = front.getBoundingClientRect();
    if (event.clientX < box.left + box.width / 2) prev();
    else next();
  });
  deck.querySelector("[data-deck-next]").addEventListener("click", next);

  // JavaScript works: show the controls and the "clickable" look
  deck.querySelector("[data-deck-controls]").hidden = false;
  deck.classList.add("is-interactive");

  // Titles that stay on one line (home.yaml → oneLineTitle, white-space in
  // warm.css): where the card is too narrow for them, their font gets just as
  // much smaller as needed. Again when the pile gets wider or narrower.
  const oneLine = [...pile.querySelectorAll("[data-one-line]")];
  let width = 0;
  const fit = () => {
    for (const title of oneLine) {
      title.style.fontSize = "";
      const over = title.scrollWidth / title.clientWidth;
      if (over > 1) title.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(title).fontSize) / over) * 10) / 10}px`;
    }
  };
  if (oneLine.length) {
    document.fonts.ready.then(fit);
    new ResizeObserver(() => {
      if (pile.offsetWidth === width) return;
      width = pile.offsetWidth;
      fit();
    }).observe(pile);
  }
})();
