export const CAREER_ASSETS_BUCKET = "career-assets";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

const MAGIC: Record<AllowedImageType, (bytes: Uint8Array) => boolean> = {
  "image/jpeg": (bytes) => bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": (bytes) =>
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a,
  "image/webp": (bytes) =>
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50,
};

export function extensionForImageType(mime: AllowedImageType): string {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

export function detectImageType(bytes: Uint8Array, declaredType: string): AllowedImageType | null {
  for (const mime of ALLOWED_IMAGE_TYPES) {
    if (MAGIC[mime](bytes)) return mime;
  }
  if ((ALLOWED_IMAGE_TYPES as readonly string[]).includes(declaredType)) {
    return null;
  }
  return null;
}

export function validateImageUpload(input: {
  bytes: Uint8Array;
  declaredType: string;
  size: number;
}): { ok: true; mime: AllowedImageType } | { ok: false; error: string } {
  if (input.size <= 0) return { ok: false, error: "Choose an image file." };
  if (input.size > MAX_IMAGE_BYTES) return { ok: false, error: "Images must be 5 MB or smaller." };
  const mime = detectImageType(input.bytes, input.declaredType);
  if (!mime) return { ok: false, error: "Use a JPEG, PNG, or WebP image." };
  return { ok: true, mime };
}

export function careerAssetPublicPath(storagePath: string): string {
  return `/api/career-assets/${storagePath.split("/").map(encodeURIComponent).join("/")}`;
}

export function publishedImageSrc(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const path = value.trim();
  if (path.startsWith("/api/career-assets/")) return path;
  try {
    const parsed = new URL(path);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.toString();
  } catch {
    // Storage paths are not absolute URLs.
  }
  if (!path.includes("://") && !path.startsWith("/") && !path.includes("..")) {
    return careerAssetPublicPath(path);
  }
  return null;
}

export function isOwnedCareerAssetPath(path: string, userId: string): boolean {
  return path.startsWith(`${userId}/`) && !path.includes("..") && path.split("/").length >= 2;
}
