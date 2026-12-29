export const RESERVED_SLUGS = [
  "admin",
  "api",
  "auth",
  "callback",
  "dashboard",
  "demo",
  "favicon",
  "forgot-password",
  "help",
  "login",
  "logout",
  "nexfolio",
  "p",
  "r",
  "robots",
  "settings",
  "signup",
  "sitemap",
  "static",
  "update-password",
  "www",
  "assets",
  "media",
  "account",
  "export",
  "delete",
] as const;

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type SlugValidation =
  | { ok: true; slug: string }
  | { ok: false; error: string };

export function validateVanitySlug(input: string): SlugValidation {
  const slug = input.trim().toLowerCase();
  if (!slug) return { ok: false, error: "Enter a slug." };
  if (slug.length < 3 || slug.length > 48) {
    return { ok: false, error: "Slug must be 3 to 48 characters." };
  }
  if (!SLUG_PATTERN.test(slug)) {
    return { ok: false, error: "Use lowercase letters, numbers, and single hyphens." };
  }
  if ((RESERVED_SLUGS as readonly string[]).includes(slug)) {
    return { ok: false, error: "That slug is reserved." };
  }
  return { ok: true, slug };
}
