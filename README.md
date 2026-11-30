# Ilham Uddin — Workspace portfolio

A portfolio that works like a design and QA tool. Visitors can:

- pick layers to jump between sections
- inspect each section's properties and QA checks
- read testimonials in comment mode
- press **Present** for a plain scrolling page

Plain HTML, CSS and JavaScript. No framework, no build step.

## Run locally

```bash
npx serve .            # or: python3 -m http.server 8080
```

Open `http://localhost:3000` (or `:8080`). Use a local server rather than opening the files directly: the site uses root-relative paths (`/css/...`).

## Structure

```
index.html              Portfolio: Hero, Principles, Case study, Experience, Skills, Contact
work/clever/index.html  Clever.com case study: Brief, Research, Design, Test + QA, Outcome
thanks/index.html       Form fallback when JavaScript is off
404.html
css/styles.css          Tokens, tool layout, frames, modes, responsive rules, no-JS fallback
css/motion.css          Motion tokens and every animation (from the motion guide)
js/data.js              Inspector content per frame: properties, QA checks, links, comments
js/app.js               Selection, layers, inspector, comments, modes, dialogs, phone tabs, tablet drawer
assets/fonts/           Bricolage Grotesque, Manrope, JetBrains Mono (SIL OFL, licences included)
assets/img/             Labelled placeholders: replace before launch
assets/ilham-uddin-cv.pdf
netlify.toml            Security and cache headers
```

## How it behaves

| Control | What it does |
| --- | --- |
| Layers (left) | Selects the frame and scrolls the canvas to it. The inspector updates. While you scroll, the layer follows what you're reading. |
| Frame label | Selects the frame. On a tablet it opens the inspector drawer; on a phone it opens the Inspect tab. |
| Inspect / Prototype tabs | Properties + QA checks, or where each button in the frame leads. Arrow keys switch tabs. |
| Comment tool | Shows numbered pins and the Comments panel. A pin highlights its thread; a thread scrolls to its pin. |
| Design / Present | Present hides the tool chrome and shows the same sections as a plain page. The choice is remembered. Esc returns to Design on desktop. |
| Hire me / Start a brief | A native `<dialog>` form. It checks the email address, posts to Netlify Forms, then shows "Brief received". If sending fails, the visitor is asked to email instead. |
| Résumé ↓ | Downloads `assets/ilham-uddin-cv.pdf`. |
| Welcome tip | Shown on the first desktop visit only (remembered in localStorage). |

## Responsive behaviour

- **1100 px and wider:** layers, canvas and inspector side by side.
- **760–1099 px:** the inspector becomes a drawer opened by the **Inspect** button.
- **Under 760 px:** opens in Present, with a floating bar for **Open workspace** and **Hire me**. The workspace becomes Canvas, Layers and Inspect tabs, and the brief opens as a bottom sheet.

## Accessibility

- **Without JavaScript:** the page reads as a normal document, and every section is real HTML with headings.
- **Keyboard and focus:** skip link, labelled landmarks, focus rings, and 44 px tap targets. Layers and the inspector use `aria-current` and `role="tablist"`.
- **Dialogs:** native `<dialog>` traps focus, closes on Esc, and returns focus to the button that opened it.
- **Reduced motion:** all animation stops.

## Before launch

Search the repo for `[` to find every placeholder.

- [ ] Clever.com case: the problem, the 3 findings, real results, timeline and team
- [ ] Real images in `assets/img/`: same file names, or update the `src` / `srcset` attributes
- [ ] Two LinkedIn recommendations: in `index.html` ("What colleagues say") and in `js/data.js` (`threads`)
- [ ] Update the QA checks in `js/data.js`: change `0` to `1` as each TODO is done
- [ ] Replace `[yourdomain]` in the canonical and Open Graph tags

## Deploy (Netlify)

1. Push to GitHub.
2. On Netlify, choose **Add new site**, then **Import from GitHub**. Leave the build command empty and set the publish directory to `/`.
3. Netlify detects the brief form automatically through `data-netlify`. To use Formspree instead, set the form's `action` to your Formspree URL.
4. Add your domain. HTTPS is set up automatically.
