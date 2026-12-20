// Builds the AI for Lazy tool pages from build/tools.json. No packages needed.
// Run from the repo root: node build/build.mjs
// Writes: /tools/, /tools/<category>/, /tools/<tool>/, /about/, /disclosure/, /privacy/,
// the tool grid inside index.html (between the tools markers) and sitemap.xml.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";

const SITE = "https://aiforlazy.com";
const IG = "https://www.instagram.com/aiforlazy.people/";
const data = JSON.parse(readFileSync("build/tools.json", "utf8"));
const { tools, categories, checked } = data;
const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
const catOf = Object.fromEntries(categories.map((c) => [c.slug, c]));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LOGO = readFileSync("assets/logo.svg", "utf8").replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const pages = []; // for the sitemap

const outLink = (t) => `href="${esc(t.url)}" rel="${t.affiliate ? "sponsored noopener" : "noopener"}" target="_blank" data-umami-event="outbound" data-umami-event-tool="${t.slug}"`;
const badge = (t) => (t.affiliate ? `<span class="badge">Affiliate</span>` : "");
const card = (t) => `<a class="tool${t.affiliate ? " aff" : ""}" href="/tools/${t.slug}/"><div class="row"><b>${esc(t.name)}</b>${badge(t)}</div><span>${esc(t.short)}</span><i>${esc(t.price)} · More →</i></a>`;
const AFF_NOTE = `<p class="note">This page has an affiliate link, marked “Affiliate”. If you upgrade to a paid plan through it, I may earn a commission at no extra cost to you. It never decides what I recommend. <a href="/disclosure/">How this works</a></p>`;

function layout({ path, title, desc, body, ld = [] }) {
  pages.push(path);
  const url = SITE + path;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="AI for Lazy">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c8ff3c">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts.css">
<link rel="stylesheet" href="/assets/site.css">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="season" id="season" hidden><span id="season-text"></span> <a href="/gifts/">Try Gift Genie →</a></div>
<div class="wrap">
<header class="nav">
  <a class="brand" href="/"><svg viewBox="0 0 1080 1080" aria-hidden="true">${LOGO}</svg>AI for Lazy</a>
  <nav class="links" aria-label="Main"><a href="/tools/">AI tools</a><a href="/gifts/">Gift Genie</a><a href="/about/">About</a><a class="ig" href="${IG}" rel="noopener">Follow</a></nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="cols">
    <span>© 2026 AI for Lazy · Work smarter. Do less.</span>
    <nav aria-label="Footer"><a href="/tools/">AI tools</a><a href="/gifts/">Gift Genie</a><a href="/about/">About</a><a href="/disclosure/">Affiliate disclosure</a><a href="/privacy/">Privacy</a><a href="${IG}" rel="noopener">Instagram</a></nav>
  </div>
  <p class="disc">Some links on this site are affiliate links. If you buy through them, I may earn a commission at no extra cost to you. As an Amazon Associate I earn from qualifying purchases. Free plans and prices change, so check each tool's site before you buy.</p>
</footer>
</div>
<script src="/assets/site.js"></script>
</body>
</html>
`;
}

function write(path, html) {
  const dir = "." + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "index.html", html);
}

const crumbs = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});

// one page per tool
for (const t of tools) {
  const c = catOf[t.category];
  const alts = (t.alts || []).map((s) => bySlug[s]).filter(Boolean);
  const path = `/tools/${t.slug}/`;
  const body = `<article class="prose tool-page">
<p class="crumbs"><a href="/tools/">AI tools</a> / <a href="/tools/${c.slug}/">${esc(c.name)}</a></p>
<h1>${esc(t.name)}</h1>
<p class="lead">${esc(t.short)}</p>
${t.affiliate ? AFF_NOTE : `<p class="note">Not sponsored. I don't earn anything from this link.</p>`}
<div class="cta-row"><a class="btn main" ${outLink(t)}>${esc(t.cta)}</a>${badge(t)}<span class="price">${esc(t.price)}</span></div>
<h2>What it does</h2>
<p>${esc(t.intro)}</p>
<h2>Use it for</h2>
<ul>${t.uses.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>
<h2>Best for</h2>
<p>${esc(t.best)}</p>
<h2>Good to know</h2>
<ul>${t.know.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>
<p class="upd">Plan details last checked on ${esc(checked)}. They change often, so check ${esc(t.name)}'s own site for current pricing and limits.</p>
<div class="cta-row"><a class="btn dark" ${outLink(t)}>${esc(t.cta)}</a></div>
${alts.length ? `<h2>Alternatives</h2><div class="grid">${alts.map(card).join("")}</div>` : ""}
<p style="margin-top:28px"><a href="/tools/${c.slug}/">More ${esc(c.name.toLowerCase())} tools →</a></p>
</article>`;
  write(path, layout({
    path, body,
    title: `${t.name}: what it does, free plan and alternatives | AI for Lazy`,
    desc: `${t.intro.split(". ")[0]}. What it's good for, what the free plan includes and the best alternatives.`.slice(0, 300),
    ld: [crumbs([["AI tools", "/tools/"], [c.name, `/tools/${c.slug}/`], [t.name, path]])],
  }));
}

// one page per category
const catBlock = (c, h = "h2") => {
  const list = tools.filter((t) => t.category === c.slug);
  return `<div class="cat" id="${c.slug}"><${h}><a href="/tools/${c.slug}/" style="text-decoration:none">${esc(c.name)}</a></${h}><p>${esc(c.blurb)}</p><div class="grid">${list.map(card).join("")}</div></div>`;
};
for (const c of categories) {
  const path = `/tools/${c.slug}/`;
  const list = tools.filter((t) => t.category === c.slug);
  const aff = list.some((t) => t.affiliate);
  const others = categories.filter((o) => o !== c);
  const body = `<section class="prose wide">
<p class="crumbs"><a href="/tools/">AI tools</a></p>
<h1>${esc(c.title)}</h1>
<p class="lead">${esc(c.blurb)} Free to start, explained in plain words.</p>
${aff ? AFF_NOTE : ""}
<div class="grid">${list.map(card).join("")}</div>
<h2>Other categories</h2>
<nav class="cats">${others.map((o) => `<a href="/tools/${o.slug}/">${esc(o.name)}</a>`).join("")}</nav>
</section>`;
  write(path, layout({
    path, body, title: `${c.title} (free to start) | AI for Lazy`,
    desc: `${c.blurb} The AI tools I actually use, what they're good for, and what the free plans include.`,
    ld: [crumbs([["AI tools", "/tools/"], [c.name, path]])],
  }));
}

// all tools
const grouped = categories.map((c) => catBlock(c)).join("\n");
write("/tools/", layout({
  path: "/tools/",
  title: "Useful AI tools by task, most free to start | AI for Lazy",
  desc: "The AI tools I actually use, sorted by task: voice, video, writing, design and slides. What each one is good for and what the free plan includes.",
  ld: [crumbs([["AI tools", "/tools/"]])],
  body: `<section class="prose wide">
<h1>AI tools by task</h1>
<p class="lead">Pick what you want to get done. Most of these are free to start.</p>
<p class="note">Only tools marked “Affiliate” are affiliate links. Everything else is not sponsored. <a href="/disclosure/">How this works</a></p>
<nav class="cats" aria-label="Categories">${categories.map((c) => `<a href="#${c.slug}">${esc(c.name)}</a>`).join("")}</nav>
${grouped}
</section>`,
}));

// plain pages: build/pages/<name>.html, first line "title | description"
for (const f of readdirSync("build/pages")) {
  const [head, ...rest] = readFileSync("build/pages/" + f, "utf8").split("\n");
  const [title, desc] = head.split(" | ");
  const path = `/${f.replace(/\.html$/, "")}/`;
  write(path, layout({ path, title: `${title} | AI for Lazy`, desc, body: `<article class="prose">\n${rest.join("\n")}</article>` }));
}

// tool grid on the homepage
const home = readFileSync("index.html", "utf8");
const START = "<!-- tools:start (built by build/build.mjs, edit build/tools.json) -->", END = "<!-- tools:end -->";
const a = home.indexOf(START), b = home.indexOf(END);
if (a < 0 || b < 0) throw new Error("tool markers missing in index.html");
writeFileSync("index.html", home.slice(0, a + START.length) + "\n" + categories.map((c) => catBlock(c, "h3")).join("\n") + "\n" + home.slice(b));

// sitemap
const today = new Date().toISOString().slice(0, 10);
const urls = ["/", "/gifts/", ...pages];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log(`Built ${pages.length} pages + homepage grid + sitemap (${urls.length} URLs).`);
