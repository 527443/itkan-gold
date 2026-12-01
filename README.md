# Itkan Gold 28920 — The Itkan Times

Website for Itkan Gold, FIRST Tech Challenge team 28920 (Plano, Texas), built from the team's engineering portfolio and styled as a newspaper front page.

It is a static site: plain HTML, CSS and a few lines of JavaScript. No framework and no dependencies.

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

## Editing

1. Change a file in `src/` (or `assets/css/site.css`).
2. Run `node build.mjs`. It reports any image reference that does not exist.
3. Open `index.html` in a browser to check, then commit and push.

The site is served by GitHub Pages from the root of the `main` branch, so a push to `main` publishes it.
