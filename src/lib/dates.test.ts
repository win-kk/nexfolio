import { describe, expect, it } from "vitest";
import {
  formatEducationEnd,
  formatExperienceEnd,
  formatMonthYear,
  formatYear,
  parseProfileDate,
} from "./dates";

describe("parseProfileDate", () => {
  it("accepts empty values", () => {
    expect(parseProfileDate("")).toEqual({ kind: "empty" });
    expect(parseProfileDate("   ")).toEqual({ kind: "empty" });
    expect(parseProfileDate(null)).toEqual({ kind: "empty" });
  });

  it("accepts Present in any common casing", () => {
    expect(parseProfileDate("Present")).toEqual({ kind: "present" });
    expect(parseProfileDate("present")).toEqual({ kind: "present" });
    expect(parseProfileDate(" PRESENT ")).toEqual({ kind: "present" });
  });

  it("parses MM/YYYY as the first of that month", () => {
    expect(parseProfileDate("06/2025")).toEqual({ kind: "date", iso: "2025-06-01" });
  });

  it("parses YYYY as January 1 of that year", () => {
    expect(parseProfileDate("2025")).toEqual({ kind: "date", iso: "2025-01-01" });
  });

  it("parses ISO calendar dates", () => {
    expect(parseProfileDate("2025-06-15")).toEqual({ kind: "date", iso: "2025-06-15" });
  });

  it("rejects invalid months and unknown text", () => {
    expect(() => parseProfileDate("13/2025")).toThrow(/Invalid date/);
    expect(() => parseProfileDate("soon")).toThrow(/Invalid date/);
  });
});

describe("date normalization", () => {
  it("shows experience dates as MM/YYYY", () => {
    expect(formatMonthYear("2025-06-01")).toBe("06/2025");
    expect(formatMonthYear("06/2025")).toBe("06/2025");
    expect(formatMonthYear("")).toBe("");
  });

  it("shows education dates as YYYY", () => {
    expect(formatYear("2025-01-01")).toBe("2025");
    expect(formatYear("2029")).toBe("2029");
  });

  it("shows current roles as Present", () => {
    expect(formatExperienceEnd(null, true)).toBe("Present");
    expect(formatExperienceEnd("Present")).toBe("Present");
    expect(formatExperienceEnd("2025-08-01")).toBe("08/2025");
    expect(formatEducationEnd(null)).toBe("");
  });
});
