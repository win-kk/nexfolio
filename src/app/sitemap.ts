import type { MetadataRoute } from "next";
import { listPublicSitemapEntries } from "@/lib/public-publications";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/login"), lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: absoluteUrl("/signup"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const { portfolios, resumes } = await listPublicSitemapEntries();

  return [
    ...staticRoutes,
    ...portfolios.map((entry) => ({
      url: absoluteUrl(`/p/${entry.slug}`),
      lastModified: entry.updated_at ? new Date(entry.updated_at) : now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...resumes.map((entry) => ({
      url: absoluteUrl(`/r/${entry.slug}`),
      lastModified: entry.updated_at ? new Date(entry.updated_at) : now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
