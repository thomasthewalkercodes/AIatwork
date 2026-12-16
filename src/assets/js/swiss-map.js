// swiss-map.js – the language map (src/_includes/components/swiss-map.njk).
// Pointing at (or tapping) a canton, or at a language under the map, raises
// that whole language region and shows a small pop-up with its name (and
// results, if the page has them) next to the pointer – or, with data-tip-fixed
// (homepage), in a fixed corner of the map for each region. The raising itself is
// CSS: the figure gets data-active="de|fr|it" ("Language map" in components.css).
// On touch screens the pop-up stays until you tap somewhere else; Escape closes it.
// Each change is also sent as a "map:region" event (detail.region = "de", "fr",
// "it" or null), so charts.js can show that region's numbers in the charts.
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
    const stats = [...tip.querySelectorAll("[data-map-stat]")];
    const note = tip.querySelector("[data-map-note]");
    const say = map.querySelector("[data-map-say]");
    const picks = [...map.querySelectorAll("[data-region]")];
    const view = svg.viewBox.baseVal;
    let active = null;

    const show = (region) => {
      if (region === active) return;
      active = region;
      map.dispatchEvent(new CustomEvent("map:region", { bubbles: true, detail: { region } }));
      if (!region) {
        delete map.dataset.active;
        say.textContent = "";
        return;
      }
      title.textContent = title.dataset[region];
      for (const stat of stats) stat.querySelector("dd").textContent = stat.dataset[region];
      if (note) note.textContent = note.dataset[region] || "";
      map.dataset.active = region;
      say.textContent = [
        title.textContent,
        ...stats.map((stat) => `${stat.querySelector("dt").textContent}: ${stat.dataset[region]}`),
        note?.textContent,
      ].filter(Boolean).join(". ");
    };

    // Puts the pop-up next to a point (screen coordinates), on the region's side
    // (data-*-side: below, right or above), kept inside the figure. Where the map
    // is small (phones), it sits just under the map instead, so the map stays visible.
    // With data-tip-fixed (homepage) it sits in the region's corner of the map
    // (data-*-corner, e.g. "top left") and doesn't follow the pointer.
    const fixed = map.hasAttribute("data-tip-fixed");
    const place = (x, y) => {
      const box = map.getBoundingClientRect();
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
      } else if (fixed) {
        const corner = title.dataset[`${active}Corner`];
        const s = svg.getBoundingClientRect();
        left = corner.includes("left") ? s.left - box.left : s.right - box.left - w;
        top = corner.includes("top") ? s.top - box.top : s.bottom - box.top - h;
      } else if (side === "right") {
        left = px + gap;
        top = py - h / 2;
        if (left + w > box.width) left = px - w - gap;
      } else if (side === "above") {
        left = px - w / 2;
        top = py - h - gap;
        if (top < 0) top = py + gap;
      } else {
        left = px - w / 2;
        top = py + gap;
        if (top + h > box.height) top = py - h - gap;
      }
      left = Math.max(0, Math.min(left, box.width - w));
      top = Math.max(0, Math.min(top, box.height - h));
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    };

    const onPointer = (event) => {
      const hit = event.target.closest("[data-canton]");
      const canton = hit && document.getElementById(hit.dataset.canton);
      if (!canton) {
        if (event.pointerType !== "touch") show(null);
        return;
      }
      // Bilingual cantons belong to two regions: stay in the current one if possible
      const regions = canton.dataset.regions.split(" ");
      show(regions.includes(active) ? active : regions[0]);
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
