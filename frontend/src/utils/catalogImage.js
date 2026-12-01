// Public catalogue display variants; the persisted image URL is never changed.
export function catalogImageUrl(source, width = 800) {
  if (typeof source !== "string" || !Number.isFinite(width)) return source;
  const match = source.match(/^(https:\/\/res\.cloudinary\.com\/[a-zA-Z0-9_-]+\/image\/upload\/)(v\d+\/[a-zA-Z0-9_./%~-]+\.(?:jpe?g|png|webp|avif))$/i);
  if (!match || match[2].includes("..")) return source;
  const size = Math.max(96, Math.min(1920, Math.round(width)));
  return `${match[1]}c_limit,w_${size},f_auto,q_auto:good/${match[2]}`;
}

export function catalogImageSet(source, widths = [320, 480, 640, 960, 1280]) {
  if (catalogImageUrl(source, widths[0]) === source) return undefined;
  return widths.map((width) => `${catalogImageUrl(source, width)} ${width}w`).join(", ");
}
