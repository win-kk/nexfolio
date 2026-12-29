const PRESENT_VALUES = new Set(["present", "current"]);

export type ParsedProfileDate =
  | { kind: "empty" }
  | { kind: "present" }
  | { kind: "date"; iso: string };

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function isValidYmd(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function isPresentDate(value: string | null | undefined): boolean {
  return PRESENT_VALUES.has((value ?? "").trim().toLowerCase());
}

/** Parse editor or database date text into empty, Present, or an ISO calendar date. */
export function parseProfileDate(value: string | null | undefined): ParsedProfileDate {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return { kind: "empty" };
  if (isPresentDate(trimmed)) return { kind: "present" };

  const monthYear = trimmed.match(/^(\d{2})\/(\d{4})$/);
  if (monthYear) {
    const month = Number(monthYear[1]);
    const year = Number(monthYear[2]);
    if (!isValidYmd(year, month, 1)) throw new Error(`Invalid date: ${trimmed}`);
    return { kind: "date", iso: `${year}-${pad2(month)}-01` };
  }

  const yearOnly = trimmed.match(/^(\d{4})$/);
  if (yearOnly) {
    const year = Number(yearOnly[1]);
    if (!isValidYmd(year, 1, 1)) throw new Error(`Invalid date: ${trimmed}`);
    return { kind: "date", iso: `${year}-01-01` };
  }

  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    const year = Number(iso[1]);
    const month = Number(iso[2]);
    const day = Number(iso[3]);
    if (!isValidYmd(year, month, day)) throw new Error(`Invalid date: ${trimmed}`);
    return { kind: "date", iso: `${year}-${pad2(month)}-${pad2(day)}` };
  }

  throw new Error(`Invalid date: ${trimmed}`);
}

export function formatMonthYear(value: string | null | undefined): string {
  const parsed = safeParse(value);
  if (!parsed || parsed.kind !== "date") return parsed?.kind === "present" ? "Present" : "";
  const [year, month] = parsed.iso.split("-");
  return `${month}/${year}`;
}

export function formatYear(value: string | null | undefined): string {
  const parsed = safeParse(value);
  if (!parsed || parsed.kind !== "date") return parsed?.kind === "present" ? "Present" : "";
  return parsed.iso.slice(0, 4);
}

export function formatExperienceEnd(endDate: string | null | undefined, isCurrent = false): string {
  if (isCurrent || isPresentDate(endDate)) return "Present";
  return formatMonthYear(endDate);
}

export function formatEducationEnd(endDate: string | null | undefined): string {
  if (isPresentDate(endDate)) return "Present";
  return formatYear(endDate);
}

function safeParse(value: string | null | undefined): ParsedProfileDate | null {
  try {
    return parseProfileDate(value);
  } catch {
    const trimmed = (value ?? "").trim();
    return trimmed ? { kind: "date", iso: trimmed } : { kind: "empty" };
  }
}
