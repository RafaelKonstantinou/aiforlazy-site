// Builds the AI for Lazy site pages from build/*.json. No packages needed.
// Run from the repo root: node build/build.mjs
// Writes: /tools/, /tools/<category>/, /tools/<tool>/, /guides/, /guides/<guide>/, /about/, /disclosure/, /privacy/,
// the tool grid and guide list inside index.html, the analytics tag in index.html and gifts/index.html, and sitemap.xml.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";

const SITE = "https://aiforlazy.com";
const IG = "https://www.instagram.com/aiforlazy.people/";
const read = (f) => JSON.parse(readFileSync(f, "utf8"));
const { tools, categories, checked } = read("build/tools.json");
const { guides, reels } = read("build/guides.json");
const { umamiWebsiteId } = read("build/site.json");
const bySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
const catOf = Object.fromEntries(categories.map((c) => [c.slug, c]));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LOGO = readFileSync("assets/logo.svg", "utf8").replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
const pages = []; // for the sitemap

// Cookie-free analytics (Umami Cloud). Empty id = no tag.
const ANALYTICS = umamiWebsiteId && /^[0-9a-f-]{36}$/i.test(umamiWebsiteId)
  ? `<script defer src="https://cloud.umami.is/script.js" data-website-id="${umamiWebsiteId}" data-domains="aiforlazy.com,www.aiforlazy.com"></script>`
  : "";

// Every outbound link carries its tracking: affiliate-click vs outbound-click, which tool, which spot on the site.
const track = (t, place) => `data-umami-event="${t.affiliate ? "affiliate-click" : "outbound-click"}" data-umami-event-tool="${t.slug}" data-umami-event-placement="${place}"`;
const outLink = (t, place) => `href="${esc(t.url)}" rel="${t.affiliate ? "sponsored noopener" : "noopener"}" target="_blank" ${track(t, place)}`;
const AFF_SMALL = `<p class="afnote">Affiliate link: I may earn a commission if you upgrade, at no extra cost to you. <a href="/disclosure/">Disclosure</a></p>`;
const ctaBlock = (t, place, cls = "main") => `<div class="cta-row"><a class="btn ${cls}" ${outLink(t, place)}>${esc(t.cta)}</a><span class="price">${esc(t.price)}</span></div>${t.affiliate ? AFF_SMALL : ""}`;
const badge = (t) => (t.affiliate ? `<span class="badge">Affiliate</span>` : "");
const card = (t) => `<a class="tool${t.affiliate ? " aff" : ""}" href="/tools/${t.slug}/"><div class="row"><b>${esc(t.name)}</b>${badge(t)}</div><span>${esc(t.short)}</span><i>${esc(t.price)} · ${t.guide ? "Guide" : "More"} →</i></a>`;
const gcard = (g) => `<a class="tool guide" href="/guides/${g.slug}/"><div class="row"><b>${esc(g.h1)}</b></div><span>${esc(g.lead)}</span><i>Step-by-step guide →</i></a>`;
const AFF_NOTE = `<p class="note">This page has an affiliate link, marked “Affiliate”. If you upgrade to a paid plan through it, I may earn a commission at no extra cost to you. It never decides what I recommend. <a href="/disclosure/">How this works</a></p>`;
const NOT_SPONSORED = `<p class="note">Not sponsored. I don't earn anything from this link.</p>`;

function layout({ path, title, desc, body, ld = [], type = "website" }) {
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
<meta property="og:type" content="${type}">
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
${ANALYTICS}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="season" id="season" hidden><span id="season-text"></span> <a href="/gifts/">Try Gift Genie →</a></div>
<div class="wrap">
<header class="nav">
  <a class="brand" href="/"><svg viewBox="0 0 1080 1080" aria-hidden="true">${LOGO}</svg>AI for Lazy</a>
  <nav class="links" aria-label="Main"><a href="/tools/">AI tools</a><a href="/guides/">Guides</a><a href="/gifts/">Gift Genie</a><a class="ig" href="${IG}" rel="noopener" data-umami-event="follow-click" data-umami-event-placement="nav">Follow</a></nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="cols">
    <span>© 2026 AI for Lazy · Work smarter. Do less.</span>
    <nav aria-label="Footer"><a href="/tools/">AI tools</a><a href="/guides/">Guides</a><a href="/gifts/">Gift Genie</a><a href="/about/">About</a><a href="/disclosure/">Affiliate disclosure</a><a href="/privacy/">Privacy</a><a href="${IG}" rel="noopener">Instagram</a></nav>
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
  mkdirSync("." + path, { recursive: true });
  writeFileSync("." + path + "index.html", html);
}
const crumbs = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});
const faqLd = (faq) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
const faqHtml = (faq) => `<h2>Questions people ask</h2><div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`;
const steps = (list) => `<ol class="steps">${list.map(([h, p]) => `<li><b>${esc(h)}</b><span>${esc(p)}</span></li>`).join("")}</ol>`;
const ul = (list) => `<ul>${list.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>`;
const guidesFor = (slug) => guides.filter((g) => g.tool === slug || (g.next?.links || []).includes(slug));

// one page per tool
for (const t of tools) {
  const c = catOf[t.category];
  const alts = (t.alts || []).map((s) => bySlug[s]).filter(Boolean);
  const gl = guidesFor(t.slug);
  const path = `/tools/${t.slug}/`;
  const G = t.guide;
  const body = `<article class="prose tool-page">
<p class="crumbs"><a href="/tools/">AI tools</a> / <a href="/tools/${c.slug}/">${esc(c.name)}</a></p>
<h1>${esc(G ? G.h.replace(/^How to /, "").replace(/^./, (x) => x.toUpperCase()) : t.name)}</h1>
<p class="lead">${esc(t.short)}</p>
${t.affiliate ? AFF_NOTE : NOT_SPONSORED}
${ctaBlock(t, "tool-top")}
<h2>What ${esc(t.name)} does</h2>
<p>${esc(t.intro)}</p>
<h2>Use it for</h2>
${ul(t.uses)}
<p><strong>Best for:</strong> ${esc(t.best)}</p>
${G ? `<h2>${esc(G.h)}</h2>${steps(G.steps)}${ctaBlock(t, "tool-steps")}
<h2>Tips that save credits and time</h2>${ul(G.tips)}
<div class="example"><h3>${esc(G.example.h)}</h3>${G.example.lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>
<h2>Free plan vs paid</h2><p>${esc(G.plans)}</p>` : `<h2>Good to know</h2>${ul(t.know)}`}
${G ? `<h2>Good to know</h2>${ul(t.know)}` : ""}
<p class="upd">Plan details last checked on ${esc(checked)}. They change often, so check ${esc(t.name)}'s own site for current pricing and limits.</p>
${ctaBlock(t, "tool-bottom", "dark")}
${G ? faqHtml(G.faq) : ""}
${gl.length ? `<h2>Step-by-step guides</h2><div class="grid">${gl.map(gcard).join("")}</div>` : ""}
${alts.length ? `<h2>Alternatives</h2><div class="grid">${alts.map(card).join("")}</div>` : ""}
<p style="margin-top:28px"><a href="/tools/${c.slug}/">More ${esc(c.name.toLowerCase())} tools →</a></p>
</article>`;
  const ld = [crumbs([["AI tools", "/tools/"], [c.name, `/tools/${c.slug}/`], [t.name, path]])];
  if (G) ld.push(faqLd(G.faq));
  write(path, layout({
    path, body, ld, type: G ? "article" : "website",
    title: `${t.title || `${t.name}: what it does, free plan and alternatives`} | AI for Lazy`,
    desc: (G ? `${G.h} step by step, what the free plan includes, tips and FAQ.` : `${t.intro.split(". ")[0]}. What it's good for, what the free plan includes and the best alternatives.`).slice(0, 300),
  }));
}

// guides
for (const g of guides) {
  const t = bySlug[g.tool];
  const path = `/guides/${g.slug}/`;
  const nextLinks = (g.next?.links || []).map((s) => bySlug[s]).filter(Boolean);
  const anyAff = nextLinks.some((x) => x.affiliate) || t.affiliate;
  const body = `<article class="prose">
<p class="crumbs"><a href="/guides/">Guides</a> / <a href="/tools/${t.slug}/">${esc(t.name)}</a></p>
<h1>${esc(g.h1)}</h1>
<p class="lead">${esc(g.lead)}</p>
${anyAff ? `<p class="note">This guide links to an affiliate partner, marked “Affiliate”. If you upgrade through it, I may earn a commission at no extra cost to you. <a href="/disclosure/">How this works</a></p>` : ""}
<div class="facts"><p><strong>Time:</strong> ${esc(g.time)}</p><p><strong>You need:</strong> ${esc(g.need.join(", "))}</p><p><strong>Tool:</strong> <a href="/tools/${t.slug}/">${esc(t.name)}</a> (${esc(t.price)}${t.affiliate ? "" : ", not sponsored"})</p></div>
${t.affiliate ? ctaBlock(t, "guide-top") : `<p class="cta-row"><a class="btn line" ${outLink(t, "guide-top")}>${esc(t.cta)}</a></p>`}
<h2>Step by step</h2>
${steps(g.steps)}
${g.prompt ? `<h2>Copy this prompt</h2><div class="prompt"><pre id="prompt">${esc(g.prompt)}</pre><button class="btn dark copy" type="button" data-copy="prompt" data-umami-event="prompt-copy" data-umami-event-guide="${g.slug}">Copy prompt</button></div>` : ""}
<h2>Tips</h2>
${ul(g.tips)}
${g.next ? `<div class="example"><h3>${esc(g.next.h)}</h3><p>${esc(g.next.p)}</p></div><div class="grid">${nextLinks.map(card).join("")}</div>` : ""}
${faqHtml(g.faq)}
<p class="upd">Checked against ${esc(t.name)}'s help pages on ${esc(checked)}. Features change, so the buttons may look slightly different.</p>
${ctaBlock(t, "guide-bottom", "dark")}
<p style="margin-top:28px"><a href="/guides/">More guides →</a> · <a href="/tools/">All AI tools →</a></p>
</article>`;
  write(path, layout({
    path, body, type: "article", title: `${g.title} | AI for Lazy`, desc: g.desc,
    ld: [crumbs([["Guides", "/guides/"], [g.h1, path]]), faqLd(g.faq),
      { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.desc, dateModified: new Date().toISOString().slice(0, 10), author: { "@type": "Organization", name: "AI for Lazy", url: SITE }, publisher: { "@type": "Organization", name: "AI for Lazy", url: SITE } }],
  }));
}
const guideItems = [
  ...guides.map((g) => ({ href: `/guides/${g.slug}/`, h: g.h1, p: g.lead })),
  ...tools.filter((t) => t.guide).map((t) => ({ href: `/tools/${t.slug}/`, h: t.guide.h, p: t.short })),
];
const guideCards = guideItems.map((x) => `<a class="tool guide" href="${x.href}"><div class="row"><b>${esc(x.h)}</b></div><span>${esc(x.p)}</span><i>Step-by-step guide →</i></a>`).join("");
write("/guides/", layout({
  path: "/guides/",
  title: "Step-by-step AI guides for lazy people | AI for Lazy",
  desc: "Short, step-by-step guides to make AI do the boring work: voiceovers, turning long videos into Reels, turning PDFs into podcasts.",
  ld: [crumbs([["Guides", "/guides/"]])],
  body: `<section class="prose wide"><h1>Step-by-step guides</h1><p class="lead">Each guide shows one job AI can do for you, start to finish, in a few minutes.</p><div class="grid">${guideCards}</div></section>`,
}));

// link-in-bio page for Instagram: every Reel's trick, newest first
write("/ig/", layout({
  path: "/ig/",
  title: "Tricks from the Reels | AI for Lazy",
  desc: "Every AI trick from the @aiforlazy.people Reels, with the step-by-step guide and links. Find the one you just watched.",
  body: `<section class="prose">
<h1>Tricks from the Reels</h1>
<p class="lead">Find the trick you just watched. Each one has the steps, the prompt and the links.</p>
<div class="reels">${reels.map((r) => `<a class="reel" href="${r.href}" data-umami-event="ig-pick" data-umami-event-hack="${r.hack ?? "guide"}">${r.hack ? `<b>#${r.hack}</b>` : `<b>★</b>`}<span>${esc(r.title)}${r.date ? `<small>${esc(r.date)}</small>` : ""}</span><i>→</i></a>`).join("")}</div>
<p class="note" style="margin-top:22px">Some guides link to affiliate partners, marked “Affiliate”. <a href="/disclosure/">Disclosure</a></p>
<div class="cta-row"><a class="btn main" href="/tools/">All AI tools</a><a class="btn line" href="/gifts/">Gift Genie</a></div>
</section>`,
}));

// one page per category
const catBlock = (c, h = "h2") => `<div class="cat" id="${c.slug}"><${h}><a href="/tools/${c.slug}/" style="text-decoration:none">${esc(c.name)}</a></${h}><p>${esc(c.blurb)}</p><div class="grid">${tools.filter((t) => t.category === c.slug).map(card).join("")}</div></div>`;
for (const c of categories) {
  const path = `/tools/${c.slug}/`;
  const list = tools.filter((t) => t.category === c.slug);
  const cg = guideItems.filter((x) => list.some((t) => x.href.includes(t.slug) || guides.some((g) => `/guides/${g.slug}/` === x.href && g.tool === t.slug)));
  write(path, layout({
    path, title: `${c.title} (free to start) | AI for Lazy`,
    desc: `${c.blurb} The AI tools I actually use, what they're good for, and what the free plans include.`,
    ld: [crumbs([["AI tools", "/tools/"], [c.name, path]])],
    body: `<section class="prose wide">
<p class="crumbs"><a href="/tools/">AI tools</a></p>
<h1>${esc(c.title)}</h1>
<p class="lead">${esc(c.blurb)} Free to start, explained in plain words.</p>
${list.some((t) => t.affiliate) ? AFF_NOTE : ""}
<div class="grid">${list.map(card).join("")}</div>
${cg.length ? `<h2>Guides</h2><div class="grid">${cg.map((x) => `<a class="tool guide" href="${x.href}"><div class="row"><b>${esc(x.h)}</b></div><span>${esc(x.p)}</span><i>Step-by-step guide →</i></a>`).join("")}</div>` : ""}
<h2>Other categories</h2>
<nav class="cats">${categories.filter((o) => o !== c).map((o) => `<a href="/tools/${o.slug}/">${esc(o.name)}</a>`).join("")}</nav>
</section>`,
  }));
}

// all tools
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
${categories.map((c) => catBlock(c)).join("\n")}
<h2>Step-by-step guides</h2><div class="grid">${guideCards}</div>
</section>`,
}));

// plain pages: build/pages/<name>.html, first line "title | description"
for (const f of readdirSync("build/pages")) {
  const [head, ...rest] = readFileSync("build/pages/" + f, "utf8").split("\n");
  const [title, desc] = head.split(" | ");
  const path = `/${f.replace(/\.html$/, "")}/`;
  write(path, layout({ path, title: `${title} | AI for Lazy`, desc, body: `<article class="prose">\n${rest.join("\n")}</article>` }));
}

// generated regions inside the hand-written pages
function region(file, name, html) {
  const s = readFileSync(file, "utf8");
  const START = `<!-- ${name}:start (built by build/build.mjs) -->`, END = `<!-- ${name}:end -->`;
  const a = s.indexOf(START), b = s.indexOf(END);
  if (a < 0 || b < 0) throw new Error(`${name} markers missing in ${file}`);
  writeFileSync(file, s.slice(0, a + START.length) + "\n" + html + "\n" + s.slice(b));
}
region("index.html", "tools", categories.map((c) => catBlock(c, "h3")).join("\n"));
region("index.html", "guides", `<div class="grid">${guideItems.slice(0, 6).map((x) => `<a class="tool guide" href="${x.href}"><div class="row"><b>${esc(x.h)}</b></div><span>${esc(x.p)}</span><i>Step-by-step guide →</i></a>`).join("")}</div>`);
region("index.html", "analytics", ANALYTICS);
region("gifts/index.html", "analytics", ANALYTICS);

// sitemap
const today = new Date().toISOString().slice(0, 10);
const urls = ["/", "/gifts/", ...pages];
writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log(`Built ${pages.length} pages, homepage regions and sitemap (${urls.length} URLs). Analytics: ${ANALYTICS ? "on" : "off (no Umami id yet)"}.`);
