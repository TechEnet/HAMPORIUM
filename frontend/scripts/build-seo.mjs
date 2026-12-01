// Run after Vite build. Creates static route-specific HEADs, not full SSR.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { PUBLIC_PAGES, getRouteSeo, seoTags } from "../src/seo/seoConfig.js";
const dist = new URL("../dist/", import.meta.url);
const original = await readFile(new URL("index.html", dist), "utf8");
const escape = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
function htmlFor(seo) {
  // Vite plugins/minifiers may remove comments; use stable data attributes instead.
  const without = original.replace(/<script\b(?=[^>]*\bdata-hp-seo\b)[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<(?:meta|link)\b(?=[^>]*\bdata-hp-seo\b)[^>]*>/gi, "")
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escape(seo.title)}</title>`);
  const tags = seoTags(seo).map(([tag, attrs]) => `<${tag} data-hp-seo ${Object.entries(attrs).map(([k,v]) => `${k}="${escape(v)}"`).join(" ")}>`);
  if (seo.schema) tags.push(`<script data-hp-seo type="application/ld+json">${JSON.stringify(seo.schema).replace(/</g, "\\u003c")}</script>`);
  if (!/<\/head>/i.test(without)) throw new Error("Vite output has no head");
  return without.replace(/<\/head>/i, `${tags.join("\n")}\n</head>`);
}
await mkdir(new URL("seo-pages/", dist), { recursive: true });
for (const path of Object.keys(PUBLIC_PAGES)) {
  const file = path === "/" ? "index.html" : `seo-pages/${path.slice(1)}.html`;
  await writeFile(new URL(file, dist), htmlFor(getRouteSeo(path)));
}
// Generic SPA deep links must not inherit homepage canonical or schema, nor
// initial noindex: Google may skip JS rendering if initial HTML has noindex.
await writeFile(new URL("seo-pages/spa.html", dist), htmlFor({ title: "HAMPORIUM", description: PUBLIC_PAGES["/"].description }));
console.log("[SEO] Generated public route metadata and SPA fallback.");
