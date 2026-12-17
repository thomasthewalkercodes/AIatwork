// Eleventy configuration – see https://www.11ty.dev/docs/config/
// You rarely need to touch this file. Content lives in src/, settings in src/_data/.

import { readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import { load as loadYaml } from "js-yaml";
import markdownIt from "markdown-it";
import markdownItAnchor from "markdown-it-anchor";

export default function (eleventyConfig) {
  // ---------------------------------------------------------------------------
  // Data: allow .yaml files in src/_data (they support comments, unlike JSON)
  // ---------------------------------------------------------------------------
  eleventyConfig.addDataExtension("yaml,yml", (contents) => loadYaml(contents));

  // ---------------------------------------------------------------------------
  // Static files copied as-is into the built site
  // ---------------------------------------------------------------------------
  eleventyConfig.addPassthroughCopy("src/assets");
  // Self-hosted fonts (no Google Fonts → no third-party requests, no tracking)
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/*/files/*-latin{,-ext}-wght-{normal,italic}.woff2":
      "assets/fonts",
  });

  // Rewrites absolute links (/about/) when the site is served from a sub-folder
  // (e.g. username.github.io/AIatwork/). Set via --pathprefix in the deploy workflow.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Links to other websites open in a new browser tab. Screen readers also hear
  // "(opens in a new tab)". Links within this website (site.yaml → url) stay as they are.
  const ownHost = new URL(loadYaml(readFileSync("src/_data/site.yaml", "utf8")).url).host.replace(/^www\./, "");
  eleventyConfig.addTransform("external-links", function (html) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith(".html")) return html;
    return html.replace(/<a\b([^>]*?\bhref="(https?:\/\/[^"]+)"[^>]*)>([\s\S]*?)<\/a>/g, (link, attrs, href, inner) => {
      if (new URL(href).host.replace(/^www\./, "") === ownHost || /\btarget=/.test(attrs)) return link;
      const rel = /\brel="([^"]*)"/.exec(attrs);
      attrs = rel
        ? attrs.replace(rel[0], `rel="${[...new Set([...rel[1].split(/\s+/), "noopener"])].join(" ")}"`)
        : `${attrs} rel="noopener"`;
      return `<a${attrs} target="_blank">${inner}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
    });
  });

  // ---------------------------------------------------------------------------
  // Markdown: give every heading an id so sections can be linked and shared
  // ---------------------------------------------------------------------------
  eleventyConfig.amendLibrary("md", (md) =>
    md.use(markdownItAnchor, {
      level: [2, 3],
      slugify: eleventyConfig.getFilter("slugify"),
    }),
  );

  // ---------------------------------------------------------------------------
  // Collections
  // ---------------------------------------------------------------------------
  // All report themes (src/findings/themes/*.md), sorted by their `order` field.
  eleventyConfig.addCollection("themes", (api) =>
    api
      .getFilteredByTag("theme")
      .sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99)),
  );

  // ---------------------------------------------------------------------------
  // Shortcodes
  // ---------------------------------------------------------------------------
  // {% todo "Chart" %} What should be built here … {% endtodo %}
  // Renders a clearly marked placeholder box. Search the project for "{% todo"
  // to get a list of everything that still needs to be implemented.
  // The boxes are hidden on the website for now: set SHOW_TODOS to true to show them again.
  const SHOW_TODOS = false;
  const md = markdownIt({ html: true });
  eleventyConfig.addPairedShortcode("todo", (content, label = "To implement") => {
    if (!SHOW_TODOS) return "";
    return `<aside class="todo" role="note"><p class="todo__label">${label}</p>${md.render(content.trim())}</aside>`;
  });

  eleventyConfig.addShortcode("year", () => String(new Date().getFullYear()));

  // Changes with every build. It is added to the CSS and JS links (?v=…), so
  // after an update browsers load the new files instead of an old copy from
  // their cache (GitHub Pages lets browsers keep files for 10 minutes).
  eleventyConfig.addGlobalData("build", () => ({ version: Date.now().toString(36) }));

  // ---------------------------------------------------------------------------
  // Filters
  // ---------------------------------------------------------------------------
  // Builds an "On this page" list from the <h2 id="…"> headings of rendered content.
  eleventyConfig.addFilter("toc", (html = "") => {
    const items = [];
    const re = /<h2 id="([^"]+)"[^>]*>(.*?)<\/h2>/g;
    let m;
    while ((m = re.exec(html))) items.push({ id: m[1], title: m[2].replace(/<[^>]+>/g, "") });
    return items;
  });

  // Data for <script type="application/json"> blocks. Escapes "<" so a text
  // containing "</script>" can never end the block early.
  eleventyConfig.addFilter("jsonScript", (value) =>
    JSON.stringify(value).replace(/</g, "\\u003c"),
  );

  // Two-digit number for theme cards: 1 → "01"
  eleventyConfig.addFilter("pad", (n) => String(n).padStart(2, "0"));

  // 100 small people (10 × 10) for the homepage cards (home/warm.njk,
  // visual: "people"). The first `users` of them are white, as if they lit up
  // one after another, row by row from the top. With `recent`, the newest
  // ones – the last that many white people, counted from the bottom up – get
  // a box around them. The label (e.g. "AI users") goes on a dark tag over
  // the box, or over the white people: over their full rows, on one line or
  // on two if it doesn't fit.
  eleventyConfig.addFilter("people", (users, recent = 0, text = "") => {
    const W = 18, H = 20, COLS = 10; // one person's place; people per row
    const people = [];
    for (let i = 0; i < 100; i++) {
      people.push({ x: (i % COLS) * W, y: Math.floor(i / COLS) * H, on: i < users });
    }
    // The people the label is about: the recent ones, or else all white ones.
    // First one: row r0, column c0; last one: row r1, up to column c1.
    const from = recent ? users - recent : 0;
    const r0 = Math.floor(from / COLS), c0 = from % COLS;
    const r1 = Math.floor((users - 1) / COLS), c1 = ((users - 1) % COLS) + 1;
    // Box around the recent people: their first row from the first of them,
    // the full rows, then their last row up to the last of them
    let box = null;
    if (recent) {
      const corners = r0 === r1
        ? [[c0, r0], [c1, r0], [c1, r0 + 1], [c0, r0 + 1]]
        : [[c0, r0], [COLS, r0], [COLS, r1], [c1, r1], [c1, r1 + 1], [0, r1 + 1], [0, r0 + 1], [c0, r0 + 1]];
      box = corners.map(([c, r]) => `${c * W},${r * H}`).join(" ");
    }
    // Room for the label: their full rows (or else their first row)
    const top = c0 === 0 ? r0 : r0 + 1, bottom = c1 === COLS ? r1 + 1 : r1;
    const area = bottom > top ? { y: top * H, h: (bottom - top) * H } : { y: r0 * H, h: H };
    area.w = COLS * W;
    // Bold letters are about 0.55 × the font size wide; lines 1.15 × apart.
    // The tag reaches PAD beyond the letters and stays MARGIN inside the room.
    const FONT = 17, CHAR = 0.55, LINE = 1.15, PAD = [7, 3], MARGIN = 4;
    const words = String(text).split(" ");
    const tagWidth = (lines) => CHAR * FONT * Math.max(...lines.map((l) => l.length)) + 2 * PAD[0];
    let lines = [words.join(" ")];
    if (tagWidth(lines) > area.w - 2 * MARGIN) {
      for (let i = 1, best = Infinity; i < words.length; i++) { // two lines, as even as possible
        const two = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
        const longest = Math.max(...two.map((l) => l.length));
        if (longest < best) { best = longest; lines = two; }
      }
    }
    const h = LINE * FONT * lines.length;
    const w = tagWidth(lines);
    const mid = area.y + area.h / 2;
    const label = text ? {
      x: area.w / 2,
      font: FONT,
      lines: lines.map((line, i) => ({ text: line, y: (mid - h / 2 + (i + 0.5) * LINE * FONT).toFixed(1) })),
      tag: { x: (area.w / 2 - w / 2).toFixed(1), y: (mid - h / 2 - PAD[1]).toFixed(1), w: w.toFixed(1), h: (h + 2 * PAD[1]).toFixed(1) },
    } : null;
    return { viewBox: `-2 -2 ${COLS * W + 4} ${10 * H + 4}`, people, box, label };
  });

  // Previous / next item in a collection (used for theme-to-theme navigation)
  eleventyConfig.addFilter("neighbours", (collection, url) => {
    const published = collection.filter((p) => p.url);
    const i = published.findIndex((p) => p.url === url);
    return { prev: published[i - 1], next: published[i + 1] };
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
