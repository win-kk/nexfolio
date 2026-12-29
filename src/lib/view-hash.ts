import { createHash } from "node:crypto";

export function hashPortfolioVisitor(input: {
  secret: string;
  ip: string;
  userAgent: string;
  slug: string;
  day: string;
}): string {
  return createHash("sha256")
    .update([input.secret, input.day, input.slug, input.ip, input.userAgent].join("|"))
    .digest("hex");
}

export function utcDayStamp(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}
