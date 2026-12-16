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

  // 3D pie chart for the homepage cards (home/warm.njk, visual: "pie"), seen
  // from above at an angle. The white slice (share, in %) starts at 12 o'clock
  // and runs clockwise. Gives the shapes for the SVG and where the share's
  // number goes.
  eleventyConfig.addFilter("pie3d", (share) => {
    const rx = 94, ry = 62, depth = 16; // top of the pie (width and height / 2), thickness
    const k = ry / rx; // how flat a circle looks from this angle
    const cx = rx + 2, cy = ry + 2;
    // Point at an angle (degrees clockwise from 12 o'clock) and distance from the middle
    const xy = (deg, r = rx, down = 0) => {
      const a = ((deg - 90) * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy + r * k * Math.sin(a) + down];
    };
    const at = (...args) => xy(...args).map((n) => n.toFixed(2)).join(" ");
    const arc = (r, from, to, sweep = 1) => `A${r} ${(r * k).toFixed(2)} 0 ${to - from > 180 ? 1 : 0} ${sweep} `;
    const end = share * 3.6;
    const slices = [
      { slice: "main", from: 0, to: end },
      { slice: "rest", from: end, to: 360 },
    ];
    // Top of each slice: a wedge of the ellipse
    const tops = slices.map(({ slice, from, to }) => ({
      slice,
      d: `M${cx} ${cy}L${at(from)}${arc(rx, from, to)}${at(to)}Z`,
    }));
    // Side walls: only the front half of the edge (3 o'clock to 9 o'clock) can be seen
    const wall = (from, to) => `M${at(from)}${arc(rx, from, to)}${at(to)}L${at(to, rx, depth)}${arc(rx, from, to, 0)}${at(from, rx, depth)}Z`;
    const walls = [];
    for (const { slice, from, to } of slices) {
      const a = Math.max(from, 90), b = Math.min(to, 270);
      if (b > a) walls.push({ slice, d: wall(a, b) });
    }
    // The share's number ("68%" is about 2.2 × 0.75 of the font size wide and
    // high, plus some room): as near the middle of the pie as it fits on the
    // white slice
    const font = 34;
    const [w, h] = [2.2 * font + 6, 0.75 * font + 6];
    const onSlice = (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const deg = ((Math.atan2(v, u) * 180) / Math.PI + 450) % 360;
      return u * u + v * v < 0.85 && deg > 0 && deg < end;
    };
    const fits = (x, y) => {
      if (Math.abs(x - cx) < w / 2 && Math.abs(y - cy) < h / 2) return false; // covers the middle point
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) if (!onSlice(x - w / 2 + (i * w) / 8, y - h / 2 + (j * h) / 4)) return false;
      return true;
    };
    let label = xy(end / 2, rx * 0.5), best = Infinity;
    for (let x = cx - rx; x <= cx + rx; x++) {
      for (let y = cy - ry; y <= cy + ry; y++) {
        const far = (x - cx) ** 2 + (y - cy) ** 2;
        if (far < best && fits(x, y)) { label = [x, y]; best = far; }
      }
    }
    return {
      viewBox: `0 0 ${2 * cx} ${cy + ry + depth + 2}`,
      tops, walls,
      label: { x: label[0].toFixed(1), y: label[1].toFixed(1), font },
    };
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
