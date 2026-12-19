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

## Adding your GitHub and IEEE links

In `index.html`, search for `[Add`. There are three hidden links: two for code on GitHub and one for the IEEE paper. For each one:

1. Replace `href="#projects"` with the real address.
2. Replace the `[Add …]` text with the words to show, such as `See the code`.
3. Delete the word `hidden` at the end of that tag.

## Run it on your computer

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```
