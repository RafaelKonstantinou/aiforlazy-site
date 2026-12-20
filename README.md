# aiforlazy.com

AI for Lazy: "Work smarter. Do less." Static site served by GitHub Pages. Gift Genie's API runs on a Cloudflare Worker (`gift-genie-api/`).

## Editing tools and pages
Tool pages, category pages, the about/disclosure/privacy pages, the homepage tool grid and `sitemap.xml` are generated.

1. Edit `build/tools.json` (tools, categories, tool guides), `build/guides.json` (tutorials) or `build/pages/*.html` (first line: `Title | description`).
2. Analytics: put the Umami Website ID in `build/site.json`.
3. Run `node build/build.mjs` from the repo root (Node 18+, no packages).
4. Commit the generated files. GitHub Pages serves them as plain HTML.

Hand-written pages: `index.html` (everything outside the `tools:start`/`tools:end` markers) and `gifts/index.html`.
