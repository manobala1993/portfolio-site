# The Mule Force

Source of [www.themuleforce.dev](https://www.themuleforce.dev/): free tools and guides for MuleSoft and Salesforce developers.

Built with **Next.js (App Router) as a fully static export**: no server, no database, hosted on GitHub Pages.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## What is where

| Path | What it is |
| --- | --- |
| `src/app/` | Routes: home, `/tools`, `/tools/[slug]`, `/guides`, `/guides/[slug]`, about, contact, privacy, 404. |
| `src/components/` | Header, footer, ⌘K command palette, theme toggle, dashboard, guides filter, reading progress, TOC. |
| `src/styles/globals.css` | The design system: tokens, glass surfaces, light and dark themes. Change colours here. |
| `src/styles/legacy.css`, `src/styles/legacy/*.css` | Skin and per-page CSS for the migrated tool and guide pages. |
| `src/lib/registry.ts` | The list of tools and guides (titles, tags, reading time). **Add a new page here first.** |
| `src/lib/site.ts` | Site name, links, and `contactEmail` (set it to show an Email button on the Contact page). |
| `content/tools`, `content/guides` | Page bodies, as HTML fragments migrated from the old pages. |
| `public/toolkit.js`, `public/api-explorer.js` | Behaviour of the SOQL/Apex builders and the API Explorer. |
| `public/extras/` | Earlier standalone utilities (PDF editor, timesheet, budget, solar, tech), unchanged. |
| `public/*.html`, `public/blog/` | Tiny redirect pages so old links (`/soql-builder.html`, ...) still land in the right place. |
| `data/`, `scripts/`, `.github/workflows/api-check.yml` | The API Explorer catalog and its nightly status check (see below). |

## Adding content

- **A guide:** add an entry to `GUIDES` in `src/lib/registry.ts` and an HTML file `content/guides/<slug>.html`. Plain article HTML (`h2`, `p`, `pre`, `.info-box`, `.warning-box`) is styled automatically when `source: 'article'`.
- **A tool:** add an entry to `TOOLS` and `content/tools/<slug>.html`. For a new React tool, create a component and render it from `src/app/tools/[slug]/page.tsx`.

## Deploying

`.github/workflows/deploy.yml` builds and publishes `out/` on every push to `main`.
One-time: **Settings → Pages → Build and deployment → Source: GitHub Actions**. The `CNAME` file in `public/` keeps the custom domain.

## Free API Explorer

A catalog of public APIs that need no sign-up, with a nightly status check, a Try it box, and cURL / JavaScript / Apex / Mule 4 snippets.

| File | What it does |
| --- | --- |
| `content/tools/api-explorer.html` + `public/api-explorer.js` | The page and its code (no dependencies). |
| `data/apis.json` | The catalog. `npm run build` copies it to `public/data/` so the site and the checker share one file. |
| `scripts/check-apis.mjs`, `scripts/run-check.sh` | The status checker (Node 18+, no dependencies). |
| `.github/workflows/api-check.yml` | Runs the checker daily at 09:17 UTC, or on demand. |

The workflow publishes `status.json` to an `api-status` branch (one commit, replaced each run); the page reads it from `raw.githubusercontent.com` and falls back to the catalog's own labels if it is missing. If the run fails at the push step, set **Settings → Actions → General → Workflow permissions** to *Read and write*.

To add an API, add an object to `apis` in `data/apis.json`, then run `node scripts/check-apis.mjs --validate`.

## Credits

The starting list of APIs comes from [public-api-lists](https://github.com/public-api-lists/public-api-lists) (MIT licence, copy in `data/LICENSE-public-api-lists.txt`). Its auth, https and CORS labels are community maintained and sometimes wrong, which is why the page shows what the nightly check saw next to them.
