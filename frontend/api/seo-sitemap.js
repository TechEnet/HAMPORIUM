// Vercel Node function. Public catalogue only; no user data, no credentials.
import { SITE_URL, PUBLIC_PAGES, validSlug } from "../src/seo/seoConfig.js";
const CATALOG_URL = "https://hamporium.onrender.com/api/catalog/products";
const MAX_PAGES = 100; // 10,000 products; fail explicitly rather than silently truncate.
const xmlEscape = value => String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"})[ch]);
export async function buildSitemap(fetcher = fetch) {
  const paths = new Set(Object.keys(PUBLIC_PAGES));
  const signal = AbortSignal.timeout(24000);
  let expectedPages = null;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = new URL(CATALOG_URL);
    url.search = new URLSearchParams({ productLine: "all", limit: "100", page: String(page) }).toString();
    const response = await fetcher(url, { signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Catalogue returned ${response.status}`);
    const data = await response.json();
    const pagination = data?.pagination;
    if (!Array.isArray(data?.products) || !Number.isInteger(pagination?.totalPages) || pagination.totalPages < 0 || pagination.page !== page || pagination.totalPages > MAX_PAGES) throw new Error("Unexpected catalogue response");
    if (expectedPages === null) expectedPages = pagination.totalPages;
    if (pagination.totalPages !== expectedPages || (page < expectedPages && data.products.length === 0)) throw new Error("Catalogue changed during sitemap generation");
    for (const product of data.products) if (validSlug(product?.slug)) paths.add(`/products/${product.slug}`);
    if (page >= expectedPages) break;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...paths].map(path => `  <url><loc>${xmlEscape(SITE_URL + path)}</loc></url>`).join("\n")}\n</urlset>\n`;
}
export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") { res.setHeader("Allow", "GET, HEAD"); return res.status(405).end(); }
  try {
    const xml = await buildSitemap();
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=300, stale-while-revalidate=600");
    // No stock, pricing, cart or payment data cached.
    return res.status(200).send(req.method === "HEAD" ? "" : xml);
  } catch (error) {
    console.error("[SEO sitemap]", error.message);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Retry-After", "60");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.status(503).send("Sitemap temporarily unavailable. Please retry.");
  }
}
