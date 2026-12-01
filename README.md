# Portfolio

Pure HTML, CSS and JavaScript. Files: `index.html`, `style.css`, `app.js`.

## Open in VS Code
1. Install VS Code and the "Live Server" extension.
2. `File → Open Folder…` and pick this `portfolio` folder.
3. Right-click `index.html` → "Open with Live Server".

## First steps
- Change `ADMIN_PASSPHRASE` at the top of `app.js`, then click **Edit Portfolio**.
- Fill Profile (name, links, usernames, photo, resume PDF).
- Contact form: create a free form at formspree.io and paste its endpoint in Profile. Until then the form reports that it is not connected.

## Deploy (GitHub Pages)
1. Create a GitHub repo, push these files to the `main` branch.
2. Settings → Pages → Deploy from branch → `main` / root.
3. Your site appears at `https://<username>.github.io/<repo>/`.
(Netlify Drop: drag the folder onto app.netlify.com/drop.)

## Important
- Edits are saved in YOUR browser (localStorage + IndexedDB). Visitors and other devices do not see them. After editing, **Export JSON** and keep it as backup.
- To make content permanent for all visitors, copy values into `DEFAULTS` in `app.js` and redeploy.
- The admin passphrase is visible in the source: it is a convenience gate, not security.
- LeetCode and Codolio stats are manual (no official public API). GitHub data is fetched live from the public REST API (60 requests/hour per visitor).
