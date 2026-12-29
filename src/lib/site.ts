const FALLBACK_APP_URL = "http://localhost:3000";

export const SITE_NAME = "Nexfolio";
export const SITE_TAGLINE = "Your Career. Your Next.";
export const SITE_DESCRIPTION =
  "Build your career profile once. Create tailored resumes and a portfolio that grows with you.";

export function getAppUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  return FALLBACK_APP_URL;
}

export function absoluteUrl(path = "/") {
  const base = getAppUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageTitle(title: string) {
  return `${title} · ${SITE_NAME}`;
}
