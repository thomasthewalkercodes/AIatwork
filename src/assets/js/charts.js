// charts.js – "in one sentence" on the findings charts
// (macros in src/_includes/components/charts.njk, styles in components.css).
//
// Pointing at a part of a chart (or tapping it, or moving to it with the Tab
// key) lights up everything in the same chart that has the same data-key: the
// part itself and its sentence – or, for one age group, its rows in all the
// small charts and its sentence under the chart. The CSS does the rest
// (.is-explaining on the chart, .is-on on what is lit up).
// Lists with data-better="higher" or "lower" also get a colour for each
// number (data-tone): good = best of the rows, mid = in between, bad = worst.
// Escape or tapping somewhere else closes the sentence again.
// The language map (swiss-map.js) sends "map:region" when a region is picked:
// charts with rows for the regions (.chart-big) then show that region's number
// large over their faded bars.

(() => {
  let current = null; // the part that is lit up
  let closing = 0;

  const close = () => {
    clearTimeout(closing);
    if (!current) return;
    const chart = current.closest("[data-explain]");
    chart.classList.remove("is-explaining");
    for (const el of chart.querySelectorAll(".is-on")) el.classList.remove("is-on");
    current = null;
  };

  // Moving from one row to the next passes through the gap between them: wait
  // a moment before closing, so the chart doesn't flicker
  const closeSoon = (part) => {
    if (part !== current) return;
    clearTimeout(closing);
    closing = setTimeout(close, 120);
  };

  const open = (part) => {
    clearTimeout(closing);
    if (part === current) return;
    close();
    current = part;
    const chart = part.closest("[data-explain]");
    chart.classList.add("is-explaining");
    for (const el of chart.querySelectorAll(`[data-key="${CSS.escape(part.dataset.show)}"]`)) {
      el.classList.add("is-on");
    }
  };

  for (const list of document.querySelectorAll("[data-explain] [data-better]")) {
    const rows = [...list.querySelectorAll("[data-value]")];
    const values = rows.map((row) => Number(row.dataset.value));
    const best = list.dataset.better === "lower" ? Math.min(...values) : Math.max(...values);
    const worst = list.dataset.better === "lower" ? Math.max(...values) : Math.min(...values);
    rows.forEach((row, i) => {
      row.dataset.tone = best === worst ? "mid" : values[i] === best ? "good" : values[i] === worst ? "bad" : "mid";
    });
  }

  for (const part of document.querySelectorAll("[data-explain] [data-show]")) {
    part.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") open(part);
    });
    part.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch" && !part.matches(":focus-visible")) closeSoon(part);
    });
    part.addEventListener("focus", () => open(part));
    part.addEventListener("blur", () => closeSoon(part));
    part.addEventListener("click", () => open(part));
  }

  document.addEventListener("pointerdown", (event) => {
    if (current && !event.target.closest("[data-show]")) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  const bigs = document.querySelectorAll(".chart-big");
  document.addEventListener("map:region", (event) => {
    const { region } = event.detail;
    if (region && bigs.length) close();
    for (const big of bigs) big.classList.toggle("is-on", big.dataset.region === region);
  });
})();
