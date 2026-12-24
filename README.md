# Physiotherapie Helter website

Static pages served by GitHub Pages straight from `master`, so the built HTML is committed.

- Edit `src/`, never the HTML files in the root. `npm run build` rewrites them.
- Text used in more than one place lives in `src/content/`.
- `bin/check` fails when the HTML and `src/` differ, on invalid HTML, broken local links or type errors.
- `css/`, `js/`, `fonts/` and `images/` are served as they are.
