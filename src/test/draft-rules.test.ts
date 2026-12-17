import { describe, expect, it } from "vitest";
import {
  canList,
  canPublish,
  needsReview,
  productSchema,
  requiredPool,
  splitOrigins,
} from "@/lib/draft-rules";
import { parseUpload } from "@/lib/shared/upload";

describe("Scope rules", () => {
  it("requires three times the served questions", () => {
    expect([5, 8, 10].map(requiredPool)).toEqual([15, 24, 30]);
  });
  it("publishes only with full pools and a score-0 CTA", () => {
    expect(canPublish(false, true)).toBe(false);
    expect(canPublish(true, false)).toBe(false);
    expect(canPublish(true, true)).toBe(true);
  });
  it("lists only published quizzes on a verified domain", () => {
    expect(canList(true, false)).toBe(false);
    expect(canList(false, true)).toBe(false);
    expect(canList(true, true)).toBe(true);
  });
  it("flags questions that are too easy or too hard after 30 serves", () => {
    expect(needsReview(29, 29)).toBe(false);
    expect(needsReview(40, 39)).toBe(true);
    expect(needsReview(40, 7)).toBe(true);
    expect(needsReview(40, 25)).toBe(false);
  });
  it("validates product origins", () => {
    const base = {
      name: "A",
      target_url: "https://a.dev",
      domain: "a.dev",
      brand_color: "#4F46E5",
      quiz_title: "Q",
      quiz_slug: "q-1",
    };
    expect(
      productSchema.safeParse({ ...base, origins: "https://docs.a.dev, http://localhost:3000" })
        .success,
    ).toBe(true);
    expect(productSchema.safeParse({ ...base, origins: "https://docs.a.dev/path" }).success).toBe(
      false,
    );
    expect(splitOrigins("a,\n b ,")).toEqual(["a", "b"]);
  });
  it("uses the platform's upload parser for duplicates", () => {
    const q = {
      level: "Expert",
      question: "Where are secrets?",
      options: ["Manager", "Source"],
      correct_index: 0,
    };
    expect(parseUpload(JSON.stringify([q, q]), "json").errors[0]?.message).toMatch(
      /duplicate of row 1/,
    );
  });
});
