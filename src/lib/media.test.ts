import { describe, expect, it } from "vitest";
import { detectImageType, validateImageUpload } from "./media";

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const webp = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);

describe("image validation", () => {
  it("detects jpeg, png, and webp magic bytes", () => {
    expect(detectImageType(jpeg, "image/jpeg")).toBe("image/jpeg");
    expect(detectImageType(png, "image/png")).toBe("image/png");
    expect(detectImageType(webp, "image/webp")).toBe("image/webp");
  });

  it("rejects oversized files and mismatched types", () => {
    expect(validateImageUpload({ bytes: jpeg, declaredType: "image/jpeg", size: 12 }).ok).toBe(true);
    expect(validateImageUpload({ bytes: jpeg, declaredType: "image/jpeg", size: 6 * 1024 * 1024 }).ok).toBe(false);
    expect(validateImageUpload({ bytes: Uint8Array.from([0x00, 0x01]), declaredType: "image/jpeg", size: 2 }).ok).toBe(false);
  });
});
