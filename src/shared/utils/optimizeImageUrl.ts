export function optimizeImageUrl(src: string | null | undefined, width = 800): string {
  const fallback = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80";
  if (!src || !src.trim()) return fallback;
  const trimmed = src.trim();

  // Inject Cloudinary CDN auto-format, auto-quality & resize transform if missing
  if (trimmed.includes("res.cloudinary.com") && trimmed.includes("/image/upload/")) {
    const afterUpload = trimmed.split("/image/upload/")[1] || "";
    if (!afterUpload.startsWith("f_") && !afterUpload.startsWith("w_") && !afterUpload.startsWith("c_")) {
      return trimmed.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width}/`);
    }
  }

  return trimmed;
}

export function isDirectCdnImage(src: string | null | undefined): boolean {
  if (!src) return true;
  return (
    src.includes("res.cloudinary.com") ||
    src.includes("images.unsplash.com") ||
    src.startsWith("data:")
  );
}
