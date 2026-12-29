# Physiotherapie Helter website

GitHub Pages serves `master` directly. Keep this local preview off Pages. It uses a dedicated host root, blocks crawlers and commits the built HTML.

- Edit `src/`, never the HTML files in the root. `npm run build` rewrites them.
- Text used in more than one place lives in `src/content/`.
- `bin/check` fails when the HTML and `src/` differ, on invalid HTML, broken local links or type errors.
- `css/`, `fonts/` and `images/` are served as they are.
