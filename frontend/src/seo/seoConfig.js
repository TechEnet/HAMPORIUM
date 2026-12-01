// Shared configuration for browser SEO, HTML build and sitemap.
export const SITE_URL = "https://www.hamporium.in";
export const SITE_NAME = "HAMPORIUM";
export const DEFAULT_IMAGE = `${SITE_URL}/social-preview.jpg`;
export const PUBLIC_PAGES = {
  "/": { title: "HAMPORIUM | Premium Gift Hampers & Personalised Gifting", description: "Discover HAMPORIUM's curated gift hampers, build your own personalised hamper and explore bulk and event gifting in India." },
  "/gifts": { title: "Shop Premium Gift Hampers | HAMPORIUM", description: "Explore ready-made gift hampers from HAMPORIUM for birthdays, weddings, festive occasions and thoughtful gifting." },
  "/custom-hamper": { title: "Build Your Own Custom Gift Hamper | HAMPORIUM", description: "Create a personalised gift hamper. Choose a box, select gifts and add decorative finishes for personal or bulk gifting." },
  "/hamper-one": { title: "Hamper One | Luxury Gift Hampers by HAMPORIUM", description: "Discover Hamper One, the premium gifting collection from HAMPORIUM, with curated signature, festive, executive and wedding hampers." },
  "/event-partners": { title: "Event & Business Gifting Partners | HAMPORIUM", description: "Explore event gifting and partnership opportunities with HAMPORIUM." },
  "/contact": { title: "Contact HAMPORIUM | Gifting Enquiries", description: "Contact HAMPORIUM for gift hamper, custom gifting and bulk order enquiries." },
};
export const BRAND_SCHEMA = { "@context": "https://schema.org", "@graph": [
  { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: SITE_NAME, publisher: { "@id": `${SITE_URL}/#organization` } },
  { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/favicon.svg` },
] };
export function cleanText(value, max = 160) {
  const text = String(value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
export function normalizePath(value) { return String(value || "/").replace(/\/+$/, "") || "/"; }
export function validSlug(value) { return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 240; }
export function getRouteSeo(pathname, search = "") {
  const path = normalizePath(pathname);
  const page = PUBLIC_PAGES[path];
  if (page) {
    const editing = path === "/custom-hamper" && new URLSearchParams(search).has("editCartItemId");
    return { ...page, canonical: `${SITE_URL}${path}`, robots: editing ? "noindex, follow" : "index, follow, max-image-preview:large", schema: path === "/" ? BRAND_SCHEMA : null };
  }
  const match = path.match(/^\/(products|collections|occasions|campaigns)\/([^/]+)$/);
  if (match && validSlug(match[2])) {
    const label = match[2].split("-").map(word => word[0].toUpperCase() + word.slice(1)).join(" ");
    return { title: `${cleanText(label, 75)} | HAMPORIUM`, description: `Explore ${cleanText(label, 95)} at HAMPORIUM.`, canonical: `${SITE_URL}${path}`, robots: "index, follow, max-image-preview:large" };
  }
  return { title: "HAMPORIUM", description: PUBLIC_PAGES["/"].description, robots: "noindex, follow" };
}
export function safeImage(value) {
  const raw = typeof value === "string" ? value : value?.url;
  try { const url = new URL(raw); return url.protocol === "https:" ? url.href : undefined; } catch { return undefined; }
}
export function getProductSeo(product, sku) {
  if (!product?.name || !validSlug(product.slug)) return null;
  const canonical = `${SITE_URL}/products/${product.slug}`;
  const name = cleanText(product.name, 150);
  const description = cleanText(product.shortDescription || product.description, 160) || `Explore ${cleanText(name, 110)} at HAMPORIUM.`;
  const images = [...new Set([...(Array.isArray(sku?.images) ? sku.images : []), ...(Array.isArray(product.images) ? product.images : [])].map(safeImage).filter(Boolean))];
  const node = { "@type": "Product", "@id": `${canonical}#product`, name, url: canonical, description };
  if (images.length) node.image = images;
  if (product.brand) node.brand = { "@type": "Brand", name: cleanText(product.brand, 120) };
  if (sku?.code) node.sku = String(sku.code);
  const price = Number(sku?.price);
  if (Number.isFinite(price) && price > 0) node.offers = { "@type": "Offer", url: canonical, priceCurrency: "INR", price };
  // Do not infer stock from an address-specific delivery estimate or fabricate ratings.
  return { title: `${cleanText(name, 75)} | HAMPORIUM`, description, canonical, image: images[0], type: "product", robots: "index, follow, max-image-preview:large", schema: { "@context": "https://schema.org", "@graph": [node, { "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: "Shop Hampers", item: `${SITE_URL}/gifts` },
    { "@type": "ListItem", position: 3, name, item: canonical },
  ] }] } };
}
export function seoTags(seo) {
  const tags = [
    ["meta", { name: "description", content: seo.description }],
    ["meta", { name: "robots", content: seo.robots }],
    ["meta", { property: "og:site_name", content: SITE_NAME }],
    ["meta", { property: "og:title", content: seo.title }],
    ["meta", { property: "og:description", content: seo.description }],
    ["meta", { property: "og:type", content: seo.type || "website" }],
    ["meta", { property: "og:image", content: seo.image || DEFAULT_IMAGE }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:title", content: seo.title }],
    ["meta", { name: "twitter:description", content: seo.description }],
    ["meta", { name: "twitter:image", content: seo.image || DEFAULT_IMAGE }],
  ];
  if (seo.canonical) tags.push(["link", { rel: "canonical", href: seo.canonical }], ["meta", { property: "og:url", content: seo.canonical }]);
  return tags.filter(([, attrs]) => Object.values(attrs).every(value => value != null));
}
