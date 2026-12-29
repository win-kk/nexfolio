export const ACCOUNT_EXPORT_VERSION = 1;

export type AccountExport = {
  version: number;
  exportedAt: string;
  account: { id: string; email: string | null };
  profile: Record<string, unknown> | null;
  experiences: Record<string, unknown>[];
  educations: Record<string, unknown>[];
  projects: Record<string, unknown>[];
  skills: Record<string, unknown>[];
  resumes: Record<string, unknown>[];
  website: Record<string, unknown> | null;
  mediaAssets: Record<string, unknown>[];
  portfolioViews: { view_count: number } | null;
};

export function buildAccountExport(input: Omit<AccountExport, "version" | "exportedAt"> & { exportedAt?: string }): AccountExport {
  return {
    version: ACCOUNT_EXPORT_VERSION,
    exportedAt: input.exportedAt ?? new Date().toISOString(),
    account: input.account,
    profile: input.profile,
    experiences: input.experiences,
    educations: input.educations,
    projects: input.projects,
    skills: input.skills,
    resumes: input.resumes,
    website: input.website,
    mediaAssets: input.mediaAssets,
    portfolioViews: input.portfolioViews,
  };
}

export function isAccountExport(value: unknown): value is AccountExport {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return (
    row.version === ACCOUNT_EXPORT_VERSION &&
    typeof row.exportedAt === "string" &&
    !!row.account &&
    typeof row.account === "object" &&
    Array.isArray(row.experiences) &&
    Array.isArray(row.educations) &&
    Array.isArray(row.projects) &&
    Array.isArray(row.skills) &&
    Array.isArray(row.resumes) &&
    Array.isArray(row.mediaAssets)
  );
}
