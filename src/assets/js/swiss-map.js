// swiss-map.js – the language map (src/_includes/components/swiss-map.njk).
// Pointing at (or tapping) a canton, or at a language under the map, raises
// that whole language region and shows a small pop-up with its name (and
// results, if the page has them) next to the pointer – or, with data-tip-over
// (homepage), over the heading and text above the map. Graubünden (data-pick="rm") shows
// Romansh-speaking Switzerland. The raising itself is CSS: the figure gets
// data-active="de|fr|it|rm" ("Language map" in components.css).
// On touch screens the pop-up stays until you tap somewhere else; Escape closes it.
// Each change is also sent as a "map:region" event (detail.region = "de", "fr",
// "it", "rm" or null), so charts.js can show that region's numbers in the charts.
//
// Wiggle: each time the map scrolls into view, the language regions wiggle very
// slightly, to show that the map can be explored. No wiggling for people who
// have reduced motion turned on.

(() => {
  const WIGGLE_MS = 1000; // length of the wiggle incl. delays (CSS ch-map-wiggle)
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  for (const map of document.querySelectorAll("[data-swiss-map]")) {
    const svg = map.querySelector("svg");
    const tip = map.querySelector("[data-map-tip]");
    const title = tip.querySelector("[data-map-title]");
    const statList = tip.querySelector("[data-map-stats]");
    const stats = [...tip.querySelectorAll("[data-map-stat]")];
    const note = tip.querySelector("[data-map-note]");
    const say = map.querySelector("[data-map-say]");
    const picks = [...map.querySelectorAll("[data-region]")];
    const view = svg.viewBox.baseVal;
    let active = null;

    // Writes a region's name, results and note into the pop-up. Regions without
    // results (Romansh) show only their name and note. Returns the results shown.
    const fill = (region) => {
      title.textContent = title.dataset[region];
      const shown = stats.filter((stat) => region in stat.dataset);
      if (statList) statList.hidden = !shown.length;
      for (const stat of shown) stat.querySelector("dd").textContent = stat.dataset[region];
      if (note) note.textContent = note.dataset[region] || "";
      return shown;
    };

    const show = (region) => {
      if (region === active) return;
      active = region;
      map.dispatchEvent(new CustomEvent("map:region", { bubbles: true, detail: { region } }));
      if (!region) {
        delete map.dataset.active;
        say.textContent = "";
        return;
      }
      const shown = fill(region);
      map.dataset.active = region;
      say.textContent = [
        title.textContent,
        ...shown.map((stat) => `${stat.querySelector("dt").textContent}: ${stat.dataset[region]}`),
        note?.textContent,
      ].filter(Boolean).join(". ");
    };

    // Puts the pop-up next to a point (screen coordinates), on the region's side
    // (data-*-side: below, right or above), kept inside the figure – except
    // above the pointer, where it may also cover the text above the map; it only
    // goes below the pointer when the screen has no room above it. Where the map
    // is small (phones), it sits just under the map instead, so the map stays visible.
    // With data-tip-over (homepage) it covers the element with that id instead (the
    // heading and text above the map), down to just above the map: see fit() below.
    const cover = map.dataset.tipOver ? document.getElementById(map.dataset.tipOver) : null;
    const room = () => svg.getBoundingClientRect().top - 8 - cover.getBoundingClientRect().top;
    const place = (x, y) => {
      const box = map.getBoundingClientRect();
      if (cover) {
        const c = cover.getBoundingClientRect();
        tip.style.width = `${c.width}px`;
        tip.style.minHeight = `${room()}px`;
        tip.style.left = `${Math.round(c.left - box.left)}px`;
        tip.style.top = `${Math.round(c.top - box.top)}px`;
        return;
      }
      const side = title.dataset[`${active}Side`];
      const gap = 14;
      const w = tip.offsetWidth;
      const h = tip.offsetHeight;
      const px = x - box.left;
      const py = y - box.top;
      let left;
      let top;
      if (box.width < 1.6 * w) {
        left = (box.width - w) / 2;
        top = svg.getBoundingClientRect().bottom - box.top - gap;
      } else if (side === "right") {
        left = px + gap;
        top = py - h / 2;
        if (left + w > box.width) left = px - w - gap;
      } else if (side === "above") {
        left = px - w / 2;
        top = py - h - gap;
        if (y - h - gap < 0) top = py + gap;
      } else {
        left = px - w / 2;
        top = py + gap;
        if (top + h > box.height) top = py - h - gap;
      }
      left = Math.max(0, Math.min(left, box.width - w));
      top = Math.min(top, box.height - h);
      if (side !== "above") top = Math.max(0, top);
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    };

    // data-tip-over: if the tallest pop-up (of all regions) needs more room than
    // the heading and text take up, that area is made taller, so the pop-up never
    // covers the map. Again whenever the map changes size and once the fonts are in.
    const fit = () => {
      cover.style.minHeight = "";
      tip.style.width = `${cover.offsetWidth}px`;
      tip.style.minHeight = "";
      let tallest = 0;
      for (const lift of svg.querySelectorAll("[data-lift]")) {
        fill(lift.dataset.lift);
        tallest = Math.max(tallest, tip.offsetHeight);
      }
      if (active) fill(active);
      const more = tallest - room();
      if (more > 0) cover.style.minHeight = `${cover.offsetHeight + more}px`;
      if (active) place();
    };
    if (cover) {
      new ResizeObserver(fit).observe(map);
      document.fonts?.ready.then(fit);
    }

    const onPointer = (event) => {
      const hit = event.target.closest("[data-canton]");
      const canton = hit && document.getElementById(hit.dataset.canton);
      if (!canton) {
        if (event.pointerType !== "touch") show(null);
        return;
      }
      // Bilingual cantons belong to two regions: stay in the current one if possible.
      // Graubünden always picks Romansh (data-pick).
      const regions = canton.dataset.regions.split(" ");
      show(canton.dataset.pick || (regions.includes(active) ? active : regions[0]));
      place(event.clientX, event.clientY);
    };
    svg.addEventListener("pointermove", onPointer);
    svg.addEventListener("pointerdown", onPointer);
    svg.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch") show(null);
    });
    document.addEventListener("pointerdown", (event) => {
      if (active && !map.contains(event.target)) show(null);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") show(null);
    });

    // The languages under the map: the pop-up points at the region (data-at)
    for (const pick of picks) {
      const open = () => {
        show(pick.dataset.region);
        const [ax, ay] = pick.dataset.at.split(" ").map(Number);
        const r = svg.getBoundingClientRect();
        place(r.left + (ax / view.width) * r.width, r.top + (ay / view.height) * r.height);
      };
      pick.addEventListener("pointerenter", open);
      pick.addEventListener("pointerleave", () => {
        if (document.activeElement !== pick) show(null);
      });
      pick.addEventListener("focus", open);
      pick.addEventListener("click", open);
      pick.addEventListener("blur", () => show(null));
    }

    // Wiggle each time the map comes into view (see the top of this file): once
    // most of it is on screen, and again only after it has left the screen
    let stopTimer = 0;
    let inView = false;
    const wiggle = () => {
      if (active || calm.matches) return;
      map.classList.remove("is-wiggling");
      void map.offsetWidth; // restart the animation
      map.classList.add("is-wiggling");
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => map.classList.remove("is-wiggling"), WIGGLE_MS);
    };
    new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.6 && !inView) {
        inView = true;
        wiggle();
      } else if (!entry.isIntersecting) {
        inView = false;
      }
    }, { threshold: [0, 0.6] }).observe(svg);
  }
})();
