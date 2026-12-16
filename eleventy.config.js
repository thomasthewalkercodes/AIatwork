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

  // Flat pie chart for the homepage cards (home/warm.njk, visual: "pie"). The
  // white slice (share, in %) starts at 12 o'clock and runs clockwise. Gives
  // the shapes for the SVG and where the slice's label (e.g. "AI users") goes:
  // on the white slice, where it keeps the most room to its edges – on one
  // line, or on two if it doesn't fit on one.
  eleventyConfig.addFilter("pie", (share, text = "") => {
    const r = 90, c = r + 2; // radius, middle
    const end = share * 3.6;
    // Point at an angle (degrees clockwise from 12 o'clock) on the edge
    const at = (deg) => {
      const a = ((deg - 90) * Math.PI) / 180;
      return [c + r * Math.cos(a), c + r * Math.sin(a)].map((n) => n.toFixed(2)).join(" ");
    };
    const wedge = (from, to) => `M${c} ${c}L${at(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(to)}Z`;
    const slices = [
      { slice: "main", d: wedge(0, end) },
      { slice: "rest", d: wedge(end, 360) },
    ];
    // Distance from a point to the edges of the white slice (negative = outside)
    const room = (x, y) => {
      const dx = x - c, dy = y - c;
      const deg = ((Math.atan2(dy, dx) * 180) / Math.PI + 450) % 360;
      if (!(deg > 0 && deg < end)) return -1;
      const line = (deg) => { // the straight edge from the middle at this angle
        const ux = Math.sin((deg * Math.PI) / 180), uy = -Math.cos((deg * Math.PI) / 180);
        return dx * ux + dy * uy <= 0 ? Math.hypot(dx, dy) : Math.abs(dx * uy - dy * ux);
      };
      return Math.min(r - Math.hypot(dx, dy), line(0), line(end));
    };
    // Label on one line, or on two lines split where they are most even
    const words = String(text).split(" ");
    const layouts = [[words.join(" ")]];
    for (let i = 1, best = Infinity; i < words.length; i++) {
      const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      const longest = Math.max(...lines.map((l) => l.length));
      if (longest < best) { best = longest; layouts[1] = lines; }
    }
    // Bold letters are about 0.6 × the font size wide; lines 1.15 × apart
    const CHAR = 0.6, LINE = 1.15, MARGIN = 5;
    let label = null;
    for (let font = 20; font >= 12 && !label; font--) {
      for (const lines of layouts) {
        const w = CHAR * font * Math.max(...lines.map((l) => l.length));
        const h = LINE * font * lines.length;
        let best = null;
        for (let x = c - r; x <= c + r; x += 2) {
          for (let y = c - r; y <= c + r; y += 2) {
            let free = Infinity;
            for (let i = 0; i <= 6 && free >= MARGIN; i++) {
              for (let j = 0; j <= 3 && free >= MARGIN; j++) free = Math.min(free, room(x - w / 2 + (i * w) / 6, y - h / 2 + (j * h) / 3));
            }
            if (free >= MARGIN && (!best || free > best.free)) best = { x, y, free };
          }
        }
        if (best) {
          label = {
            x: best.x.toFixed(1),
            font,
            lines: lines.map((line, i) => ({ text: line, y: (best.y - h / 2 + (i + 0.5) * LINE * font).toFixed(1) })),
          };
          break;
        }
      }
    }
    return { viewBox: `0 0 ${2 * c} ${2 * c}`, slices, label };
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
