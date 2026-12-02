# Abdulmatin Samadi — Portfolio

Personal developer portfolio. Pure HTML, CSS and JavaScript — no frameworks, no build step.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Structure

```
index.html        # all content + SEO meta + JSON-LD + SVG icon sprite
css/style.css     # design tokens (dark/light), components, responsive rules
js/main.js        # theme toggle, mobile menu, project galleries + full-screen viewer, contact form
assets/favicon.svg
robots.txt, sitemap.xml
```

## Contact details

| What | Value | Where in `index.html` |
|------|-------|-----------------------|
| Email | `abdulmatin.samadi888@gmail.com` | contact section, `data-email` on the form, footer |
| Telegram | `t.me/Abdulmatin_Samadi` | hero, mobile menu, contact, footer, JSON-LD |
| Instagram | `instagram.com/samadi_dev` (@Samadi_dev) | hero, contact, footer, JSON-LD |

## Customize before publishing

Search `index.html` for these and check them:

| What | Where |
|------|-------|
| LinkedIn `linkedin.com/in/abdulmatin-samadi` (guessed — not confirmed yet) | hero, mobile menu, footer, JSON-LD |
| Domain `abdulmatin-samadi-portfolio.vercel.app` | `<link rel="canonical">`, Open Graph, JSON-LD, `robots.txt`, `sitemap.xml` |

### Projects & screenshots

Each project in `#projects` has a slider of 5 screenshots (autoplay every 4.5 s while on screen; pauses on hover, keyboard focus, the pause button or reduced-motion settings) in `assets/projects/<name>/`:
`1.jpg … 5.jpg` (1280×800, shown large / full-screen) and `1-thumb.jpg … 5-thumb.jpg` (480×300 thumbnails).
`1-640.jpg` and `1-800.jpg` are lighter copies of the first screenshot that phones load (via `srcset`), and `N-s.jpg` (240×150) are the small images in the thumbnail strip. Regenerate them if you replace a screenshot.
To replace a screenshot, overwrite both files with the same name. Captions live in each thumbnail's `data-caption`.

| Project | Link on the page |
|---------|------------------|
| DreamZone | https://dreamzonelc.uz (repository is private) |
| Hisobchi AI | — (repository is private) |
| DreamZone Mock | https://mock.77-216-159-161.sslip.io/ (repository is private) |
| SQB Website | https://sqb-website.onrender.com (repository is private) |
| Online Education | https://github.com/abdulmatin-samadi/Eduhub |

Private repositories show a "Private repository" badge instead of a GitHub button, because visitors would get a 404.
If you make a repository public, replace its `<span class="private-chip">…</span>` with a GitHub button like the EduHub one.

### Contact form

The form opens the visitor's email app with the message pre-filled (`mailto:`), so it works without a backend. To receive messages directly, create a free form on [Formspree](https://formspree.io), set the form's `action` to your endpoint, and remove the `submit` handler in `initContactForm()`.

### Profile photo

The photo is `assets/profile.jpg` (square, 640×640), used for social previews (`og:image`). The hero and About card load the smaller copies `profile-480.jpg` and `profile-200.jpg`. To change the photo, replace all three files.

## Live site & deploy

| | Address | Hosting |
|---|---|---|
| Main | https://abdulmatin-samadi-portfolio.vercel.app | Vercel project `abdulmatin-samadi-portfolio`, connected to this repository |
| Mirror | https://abdulmatin-samadi.github.io | GitHub Pages, `main` branch, root folder |

Push to `main` and both update automatically within a minute or two. Both are free.
The old Vercel address `abdulmatin-samadigithubio.vercel.app` redirects to the main one.
`vercel.json` sets browser caching for `assets/` (7 days) and basic security headers on Vercel.

---

Designed & Built by Abdulmatin Samadi · © 2026 All Rights Reserved.
