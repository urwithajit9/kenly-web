import { describe, expect, it } from "vitest";
import { DEFAULT_CONSENT, canCaptureLead, isConsentCurrent } from "@/lib/consent-rules";

describe("Consent rules", () => {
  it("leaves consent unticked by default", () => expect(DEFAULT_CONSENT).toBe(false));
  it("captures a lead only after explicit consent", () => {
    expect(canCaptureLead(false)).toBe(false);
    expect(canCaptureLead(true)).toBe(true);
  });
  it("treats older consent versions as outdated", () => {
    expect(isConsentCurrent("2026-11-01", "2026-12-17")).toBe(false);
    expect(isConsentCurrent("2026-12-17", "2026-12-17")).toBe(true);
  });
});
