# Zunpeng Liu Lab website, v4

Plain HTML/CSS/JS, no build step. Hosted on GitHub Pages.

## Updating content — edit `js/data.js` only
- `LAB` — name, address, profile links, and scrambled emails (`mail.office` = People and footer, `mail.apply` = applications). Never type a plain address into a page
- `DIRECTIONS` — the three research directions (title, image, bullet points)
- `PUBS` — all publications. `selected: true` also lists a paper at the top; `first`, `kind` drive the filters; `featured: true` + `img` puts it on the home page
- `NEWS` — talks and lab news only. Papers appear in News automatically from `PUBS` (they need a `date`). `NEWS_SINCE` sets the first year shown
- `PI`, `TEAM` — people. Put photos in `images/people/` and set `photo: "images/people/name.jpg"`

Home headline, lead and the four themes under it are in `index.html`.
Colors: `--accent` / `--accent-2` at the top of `css/style.css`.

Research schematics were taken off the page; the drawings are kept in `js/schematics.js`, which no page loads.
Home animation: `js/brain.js` (drawing) + `js/anatomy.js` (points from BodyParts3D, CC BY-SA 2.1 Japan; keep the credit in the footer).

## Preview locally
    python3 -m http.server 8000      # then open http://localhost:8000

## Deploy (GitHub Pages + custom domain)
1. Push this folder to the `zunpengliu.github.io` repo (or a new repo).
2. Repo → Settings → Pages → Source: "Deploy from a branch", `main`, `/ (root)`.
3. There is no `CNAME` file yet: add one only after the domain is bought. At your registrar add DNS records:
   - `A`  `@`   → 185.199.108.153 / 185.199.109.153 / 185.199.110.153 / 185.199.111.153
   - `CNAME` `www` → `zunpengliu.github.io`
4. Settings → Pages → enter the domain, wait for the check, tick "Enforce HTTPS".
