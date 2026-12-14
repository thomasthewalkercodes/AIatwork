# AI & People at Work – website

Public website for the **AI & People at Work** study (University of Zurich, Chair of Work and Organizational Psychology). It presents the report's findings in a more accessible, interactive way: theme pages, a self-check ("How do you compare?") and an interactive language-region map.

**Status:** the findings pages show the first results from the media release draft (December 2026; **under embargo until it is published**). Notes on what still needs to be built are kept as **"To build"** boxes in the source; they are hidden on the website for now (see "Find everything that still needs work" below). The self-check works end to end, but with **invented demo values** (see below).

Built with [Eleventy](https://www.11ty.dev/), a simple static site generator. The output is plain HTML/CSS, so the site is fast and secure and doesn't need a server or a database. There are no cookies and no third-party requests apart from GoatCounter's visit statistics (no cookies, no personal data). Fonts are self-hosted.

---

## Quick start

You need [Node.js](https://nodejs.org/) (version 20 or newer).

```bash
npm install      # once, installs Eleventy and the fonts
npm start        # local preview at http://localhost:8080 (reloads on save)
npm run build    # builds the finished site into _site/
```

---

## Where things are

```
src/
├── _data/                  ← SETTINGS & CONTENT LISTS (edit these most)
│   ├── site.yaml           site name, contact emails, social links, report PDF, active design
│   ├── navigation.yaml     header menu + footer links
│   ├── home.yaml           all homepage texts
│   ├── team.yaml           research team (About page)
│   ├── swissmap.json       canton shapes for the language map (FSO/swisstopo, generated – don't edit by hand)
│   └── selfcheck.yaml      self-check questions, answer scales, result-card texts, comparison values (demo)
│
├── findings/
│   ├── index.njk           /findings/ overview page
│   └── themes/             ONE FILE PER THEME (Markdown) → /findings/<file-name>/
│       ├── ai-use.md         1  AI use at work
│       ├── differences.md    2  Gender, age and language region (+ map)
│       ├── personal.md       3  Personal level
│       ├── colleagues.md     4  Interpersonal level
│       ├── organisation.md   5  Organisational level
│       ├── society.md        6  Societal level
│       └── trends.md         upcoming (wave 2) – card only, no page yet
│
├── self-check/             /self-check/
├── report/                 /report/   (download, method, citation)
├── about/                  /about/    (mission, story, team, partners)
├── contact/                /contact/  (media, form, social, feedback)
├── newsletter/             /newsletter/
├── privacy/ imprint/       legal pages
├── 404.njk                 "page not found"
├── index.njk               homepage (shows the design set in site.yaml)
│
├── design-options/         TEMPORARY: the three homepage designs for comparison
│
├── _includes/              TEMPLATES (change the look/structure of many pages at once)
│   ├── layouts/            base.njk (HTML shell), page.njk (normal page), theme.njk (theme page)
│   ├── partials/           header, footer, design-switcher (temporary)
│   ├── components/         theme card, language map, map of Europe, line drawings, charts, self-check banner, logo, LinkedIn icon
│   └── home/               the three homepage layouts: editorial / swiss / warm
│
└── assets/
    ├── css/
    │   ├── base.css        reset, typography, header, footer, buttons, accessibility
    │   ├── components.css  cards, charts, forms, placeholders, team grid, …
    │   ├── fonts.css       self-hosted fonts
    │   └── themes/         editorial.css / swiss.css / warm.css (colours, fonts, homepage)
    ├── js/                 main.js (mobile menu), self-check.js (self-check + shareable result card),
    │                       swiss-map.js (language map), home-deck.js (cards next to the homepage title),
    │                       charts.js (findings charts: the short sentence when pointing at a chart)
    ├── img/                favicon, team photos
    └── downloads/          the report PDF goes here
```

---

## Common edits

| I want to… | Edit |
|---|---|
| Change a homepage text | `src/_data/home.yaml` |
| Change the clickable cards next to the homepage title | `src/_data/home.yaml` → `cards:` (bar values: a number such as `65` is drawn to scale; `"XX %"` = placeholder) |
| Change the region results under the homepage map | `src/_data/home.yaml` → `map:` → `stats:` (one line per result, one value per language region) |
| Let search engines list the site (at launch) | `src/_data/site.yaml` → `noindex: false` |
| Change the menu or footer links | `src/_data/navigation.yaml` |
| Add contact emails or social links | `src/_data/site.yaml` |
| Write content for a theme | `src/findings/themes/<theme>.md` (Markdown) |
| Change a chart or its numbers | In the theme file: the `charts.figures`, `charts.bars`, `charts.barList`, `charts.stacked` or `charts.dumbbell` call. How they work: `src/_includes/components/charts.njk` |
| Change the short sentence that appears when pointing at a chart | In the same chart call: `say: "…"` (bars, barList: per group; stacked, dumbbell: the last value). The age chart lights up one age group instead: its sentences are in `rows:` at the end of the call |
| Add a new theme | Copy a file in `src/findings/themes/`, change `title`, `order`, `summary` |
| Publish an upcoming theme | Remove `status: upcoming` and `permalink: false` from its file |
| Announce a finding that will be added to a theme | In the theme file's front matter: `comingNext:` list. It appears under "Coming next" on /findings/ and greyed out in the theme's "On this page" list. When it's published: add the `##` section and remove it from the list |
| Add the report PDF | Put it in `src/assets/downloads/`, set `report.available: true` in `site.yaml` |
| Add team members or photos | `src/_data/team.yaml` + photos in `src/assets/img/team/` |
| Choose self-check questions | `src/_data/selfcheck.yaml` → `enabled: true/false` |
| Change the result-card texts or "AI-at-work types" | `src/_data/selfcheck.yaml` → `card:` per question, `personas:` |
| Put in the real comparison values | `src/_data/selfcheck.yaml` → `benchmark:` per question, then `demo: false` |
| Change colours or fonts | `src/assets/css/themes/<active theme>.css` (top of file) |

**Find everything that still needs work:** search the project for `{% todo` (placeholder boxes) and `TODO` (missing values). The placeholder boxes are hidden on the website for now; to show them again, set `SHOW_TODOS = true` in `eleventy.config.js` (then restart `npm start`).

---

## Design

**Chosen: C · Warm.** Friendly and self-check-first: rounded shapes, coral red on cream, Atkinson Hyperlegible Next (a very legible typeface). All pages use it (`theme: "warm"` in `src/_data/site.yaml`). Colours, fonts and the warm look of the inner pages are in `src/assets/css/themes/warm.css`.

The other two options (A · Editorial, B · Swiss grid) can still be previewed at `/design-options/`. Optional clean-up once nobody needs them: delete `src/design-options/`, `editorial` and `swiss` in `src/_includes/home/` and `src/assets/css/themes/`, `src/_includes/partials/design-switcher.njk`, and the "Design preview tools" block at the end of `components.css`.

### Logo

The official logo files are in `src/assets/img/logo/` (unchanged copies from the logo package):

| Where | What is used |
|---|---|
| Browser tab icon | `ai-people-at-work-icon.svg` (+ `apple-touch-icon.png`, the same icon on white for iPhones) |
| Header | the logo mark in full colour + the name as text: `src/_includes/components/logo-mark.njk` |
| Footer | the logo mark in white + the name as text: `src/_includes/components/logo-mark-white.njk` |
| Self-check card and saved image | top: `ai-people-at-work-horizontal-white-no-tagline.svg` (the official white logo with the "Powered by" line removed); bottom: UZH and UZH.ai Hub logos in white |
| Homepage ("A study by …") | UZH logo, black: `uzh-logo.svg`, and UZH.ai Hub logo, black: `uzh-ai-hub-logo-black.png` |
| Footer | UZH logo, white: `uzh-logo-white.svg`, and the UZH.ai Hub logo, white: `uzh-ai-hub-logo-white.png` |

The UZH and UZH.ai Hub logo files are set in `src/_data/site.yaml` (`organisation.logo`, `organisation.logoWhite`, `hub.logo`). The UZH.ai Hub sent only a small PNG with a white background (`uzh-ai-hub-logo.png`); the black and white versions are made from it (cropped, transparent background). An SVG from the Hub would be sharper.

The two marks are the bars, circles and sparkles from the official files, without the wordmark, because the "Powered by UZH.ai Hub" line would be too small to read at header size. If the logo changes, replace the files in `src/assets/img/logo/` and the shapes in the two `logo-mark` files.

---

## Self-check

`/self-check/` asks 4 questions, one at a time (AI users skip the non-user question "Why don't you use AI at work?" – several answers possible –, non-users skip the AI-users-only question), then shows a personal **result card** in the style of a year-in-review "wrapped" story:

- an "AI-at-work type" (e.g. *The Explorer*), based on how often people use AI and whether they see more benefits or risks. The card labels it "Fictional type · for illustration only";
- one line per question ("More open than XX % of AI users") with a small track: ● me vs. ○ the average;
- two card colours (Coral, Dark red), switched under the card. The colours are CSS variables on `.sc-deck` in `components.css`; the saved image reads them from there;
- The card is drawn once as a 1080 × 1920 PNG (Instagram story size) on the visitor's device; both buttons use that image. No server is involved.
- **Share card** attaches the PNG itself through the device's share menu (Web Share API with files), so it lands in the post or message started there (LinkedIn, Instagram, WhatsApp, … – whatever the device offers). Where the browser can't share files, it copies the image (or else saves it) and tells the visitor to add it by hand. **Save image** downloads it.

The card is made in the browser. Answers are only counted anonymously with GoatCounter (how often each answer was chosen), see Privacy below.

**Demo data:** the comparison values in `selfcheck.yaml` are invented round numbers, clearly marked there. The card and the result page no longer say "Demo data" (the card shows the website address instead), so shared cards don't show that the values are invented. Replace them with the weighted survey results before launch, then set `demo: false`.

---

## Publishing (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

One-time setup on GitHub:

1. **Settings → Pages → Build and deployment → Source:** choose **GitHub Actions**.
2. Optional custom domain (e.g. `aiatwork.ch`): enter it under **Settings → Pages → Custom domain** and set up the DNS records at the domain registrar. A `CNAME` file is not needed with this workflow.
3. Tick **Enforce HTTPS** (free certificate from GitHub).

---

## Principles

- **Privacy:** no cookies and no external fonts or embeds. The only external script is GoatCounter's visit counter (`site.yaml` → `goatcounter`; empty = off), which uses no cookies and stores no personal data. It also counts self-check events, without anything that identifies the visitor: card shown (`self-check-card`), Share card pressed (`self-check-share`) and each answer given (`self-check-answer/<question code>/<answer number>`, sent when the card is shown). Details: top of `src/assets/js/self-check.js`. A Content Security Policy in `src/_includes/layouts/base.njk` blocks anything else that isn't loaded from this website. If you add a service later (form, newsletter), add its domain there and describe it on the privacy page.
- **Accessibility (WCAG 2.2 AA):** semantic HTML, skip link, keyboard navigation, visible focus, AA colour contrast in all three designs, reduced motion respected. Every chart needs a text summary and a data table, and must never rely on colour alone.
- **Works without JavaScript:** JavaScript only adds extras (mobile menu, self-check, map).
