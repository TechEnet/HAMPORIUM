import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { getRouteSeo, getProductSeo, normalizePath, seoTags } from "./seoConfig.js";

function applySeo(seo) {
  document.title = seo.title;
  document.head.querySelectorAll("[data-hp-seo]").forEach(node => node.remove());
  for (const [tag, attrs] of seoTags(seo)) {
    const node = document.createElement(tag);
    node.setAttribute("data-hp-seo", "");
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    document.head.appendChild(node);
  }
  if (seo.schema) {
    const node = document.createElement("script");
    node.type = "application/ld+json";
    node.setAttribute("data-hp-seo", "");
    node.textContent = JSON.stringify(seo.schema).replace(/</g, "\\u003c");
    document.head.appendChild(node);
  }
}
export default function SiteSeo() {
  const { pathname, search } = useLocation();
  // Product query changes must not replace already-loaded product metadata.
  const relevantSearch = normalizePath(pathname) === "/custom-hamper" ? search : "";
  useLayoutEffect(() => { applySeo(getRouteSeo(pathname, relevantSearch)); }, [pathname, relevantSearch]);
  return null;
}
export function useProductSeo({ slug, product, selectedSku, loading, missingSlug }) {
  useEffect(() => {
    const path = `/products/${slug}`;
    if (normalizePath(window.location.pathname) !== path || loading) return;
    if (product?.slug === slug) {
      const seo = getProductSeo(product, selectedSku);
      if (seo) applySeo(seo);
    } else if (missingSlug === slug) {
      applySeo({ title: "Product not found | HAMPORIUM", description: "This product is not currently available in our catalogue.", robots: "noindex, follow" });
    }
  }, [slug, product, selectedSku, loading, missingSlug]);
}
