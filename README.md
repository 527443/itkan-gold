# Itkan Gold 28920 — The Itkan Times

Website for Itkan Gold, FIRST Tech Challenge team 28920 (Plano, Texas), built from the team's engineering portfolio and styled as a newspaper front page.

It is a static site: plain HTML, CSS and a few lines of JavaScript. No framework and no dependencies.

This repo holds all three parts of the team's portfolio:

| Part | Where | Published at |
| --- | --- | --- |
| Website | `index.html`, built from `src/` | https://527443.github.io/itkan-gold/ |
| Presentation (auto-playing slide show) | `slides/` | https://527443.github.io/itkan-gold/slides/ |
| Portfolio document | `portfolio/itkan-gold-portfolio.pdf` | A PDF exported from the team's Canva design. Canva holds the original: after editing it there, export a new PDF over this file. |

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | The built page that is served. Generated: do not edit by hand. |
| `src/shell.html` | Page frame: head, navigation, masthead, front page, footer. |
| `src/sections/NN-name.html` | One file per portfolio section, in page order. |
| `src/sections/NN-name.css` | Optional styles for one section; selectors are prefixed with the section id. |
| `assets/css/site.css` | Shared design kit (type, grid, cards, figures, tables). |
| `assets/css/sections.css` | Generated from `src/sections/*.css`. |
| `assets/img/` | Images taken from the portfolio, as WebP. |
| `build.mjs` | Assembles `index.html` and `sections.css`. |
| `slides/` | The slide show: `index.html`, `slides.css`, `slides.js`. No build step. It uses the images in `assets/img/`. |
| `portfolio/` | The portfolio as a PDF. |

## Slides

Slides are the `<section class="slide">` blocks in `slides/index.html`. Add `data-dur="12"` to set how many seconds one stays up (default 10) and `data-label` for the text in the top bar. Space pauses and plays, the arrow keys step, F goes full screen, and a click on the progress strip jumps to a slide. Add `?slide=5` to the address to start on slide 5.

## Editing

1. Change a file in `src/` (or `assets/css/site.css`).
2. Run `node build.mjs`. It reports any image reference that does not exist.
3. Open `index.html` in a browser to check, then commit and push.

The site is served by GitHub Pages from the root of the `main` branch, so a push to `main` publishes it.
