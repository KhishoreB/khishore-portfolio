# Khishore B — Portfolio

Live at **https://khishoreb.github.io/khishore-portfolio/**

A hand-coded, interactive portfolio: plain HTML, CSS and JavaScript, with no build step and no dependencies. GitHub Pages serves the files in this repository as they are.

## Update the site

Edit a file here on GitHub (open it and click the pencil icon), or upload a new version of it, then commit. The live site updates by itself within a minute or two. To see the update, refresh the page with Ctrl+F5 (Cmd+Shift+R on a Mac).

## Files

| File | What it does |
|---|---|
| `index.html` | Page content |
| `styles.css` | Styles and animations. The accent colour is `--accent` near the top |
| `app.js` | Typed tagline, live order book demo, chat terminal and copy-email buttons |
| `interactive.js` | Cursor glow, scroll progress bar, active nav link, scroll reveals, cards, count-up numbers, the skills explorer, the draggable skills strip and the contact form |
| `Khishore_B_CV.pdf` | The file behind the CV and Download CV buttons. To update it, upload a new one with the same name |
| `tue-logo.png` | The TU/e logo on the location card |
| `.nojekyll` | Tells GitHub Pages to serve the files exactly as they are |

## Links on the site

The site links to the GitHub profile, the IEEE Xplore paper, and the code for the missing-person detection system and the e-commerce app.

The limit order book simulator has no public code yet, so its code link is hidden. When you put it on GitHub, open `index.html` and search for `[Add GitHub link]`. Then:

1. Replace `href="#projects"` with the repository's address.
2. Replace `[Add GitHub link]` with `See the code`.
3. Delete the word `hidden` at the end of that tag.

## Run it on your computer

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```
