function supabaseOrigins() {
  const origins = new Set<string>(["https://*.supabase.co", "wss://*.supabase.co"]);
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!configured) return [...origins];

  try {
    const url = new URL(configured);
    origins.add(url.origin);
    if (url.protocol === "https:") origins.add(`wss://${url.host}`);
    if (url.protocol === "http:") origins.add(`ws://${url.host}`);
  } catch {
    // Keep the wildcard Supabase hosts when the env value is not a valid URL.
  }

  return [...origins];
}

export function contentSecurityPolicy() {
  const supabaseHosts = supabaseOrigins();
  const connectSrc = ["'self'", ...supabaseHosts].join(" ");
  const imgSrc = ["'self'", "data:", "blob:", "https:", ...supabaseHosts.filter((origin) => origin.startsWith("https://") || origin.startsWith("http://"))].join(" ");

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${imgSrc}`,
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    ...(process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://")
      ? ["upgrade-insecure-requests"]
      : []),
  ].join("; ");
}

function shouldSendHsts() {
  if (process.env.VERCEL) return true;
  return Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"));
}

export function securityHeaders() {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy() },
    ...(shouldSendHsts()
      ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
      : []),
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
    { key: "X-DNS-Prefetch-Control", value: "off" },
  ];
}
