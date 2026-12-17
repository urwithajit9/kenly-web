import { describe, expect, it } from "vitest";
import { effectiveModules } from "@/lib/modules";

describe("effectiveModules", () => {
  const all = { leads: true, badges: true, sponsors: true };
  it("keeps modules whose product is enabled", () => {
    expect(effectiveModules(["leads", "skills"], all)).toEqual(all);
  });
  it("drops leads without the leads product and badges without skills", () => {
    expect(effectiveModules(["skills"], all)).toEqual({
      leads: false,
      badges: true,
      sponsors: true,
    });
    expect(effectiveModules(["leads"], all)).toEqual({
      leads: true,
      badges: false,
      sponsors: true,
    });
  });
  it("never turns on a module the quiz has off", () => {
    expect(
      effectiveModules(["leads", "skills"], { leads: false, badges: false, sponsors: false }),
    ).toEqual({
      leads: false,
      badges: false,
      sponsors: false,
    });
  });
});
