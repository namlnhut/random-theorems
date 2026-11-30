# Theorem Draw

Draw a random university-level theorem, read a one-sentence summary, then study it on Wikipedia.
A static Vue 3 site with a JSON database. No build step and nothing to install.

## Features

- Random draws that favor theorems you have not seen
- Category filters, search, and a study list
- Progress saved in the browser
- Light and dark mode
- Shareable links: `?t=<title>` opens a theorem, `?go=1` redirects to a random article

## Quick start

Requires Python 3 for the preview server.

```sh
python3 scripts/theorems.py serve
```

Then open http://localhost:8000.

## Project structure

```
.github/workflows/      checks and GitHub Pages deployment
scripts/theorems.py     manage, validate and preview the database
src/                    the website
  index.html
  css/theme.css         colors
  css/style.css         layout
  js/main.js            entry point
  js/store.js           saved progress and preferences
  js/data.js            database loader
  js/components/        Vue components
  js/vendor/            Vue 3.5.13 (MIT)
  data/config.json      site name, list sizes, categories
  data/theorems/        one JSON file per category
tests/                  tests for the database tool
```

## Deployment

1. Push the repository to GitHub.
2. Under **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to `main`, or run the **Deploy** workflow from the Actions tab.

Each push to `main` is checked, then published.

See [CONTRIBUTING.md](CONTRIBUTING.md) to add or edit theorems.

## Update

1. Fix something.
