import { useState } from "react";
import { catalogImageUrl, catalogImageSet } from "../utils/catalogImage.js";

export default function CatalogImage({ src, alt = "", width = 800, widths, sizes, loading = "lazy", onError, ...rest }) {
  const [failedVariant, setFailedVariant] = useState(null);
  const variant = catalogImageUrl(src, width);
  const optimized = variant !== src && failedVariant !== src;
  const srcSet = optimized && sizes ? catalogImageSet(src, widths) : undefined;
  return <img {...rest} src={optimized ? variant : src} srcSet={srcSet}
    sizes={srcSet ? sizes : undefined} alt={alt} loading={loading} decoding="async"
    onError={(event) => {
      if (optimized) { setFailedVariant(src); return; }
      onError?.(event);
    }} />;
}
