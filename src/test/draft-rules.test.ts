import { describe, expect, it } from "vitest";
import { canList, canPublish, parseQuestionImport, requiredPool } from "@/lib/draft-rules";

describe("Scope rules", () => {
  it("requires 15 questions for a 5-question session", () => expect(requiredPool(5)).toBe(15));
  it("requires 24 questions for an 8-question session", () => expect(requiredPool(8)).toBe(24));
  it("requires 30 questions for a 10-question session", () => expect(requiredPool(10)).toBe(30));
  it("requires a platform publish check", () => { expect(canPublish(false, "Read docs")).toBe(false); expect(canPublish(true, "Read docs")).toBe(true); });
  it("requires a score-0 CTA", () => expect(canPublish(true, " ")).toBe(false));
  it("requires verified domain ownership for directory listing", () => { expect(canList(false)).toBe(false); expect(canList(true)).toBe(true); });
  it("flags duplicate questions", () => {
    const q = { prompt: "Where are secrets?", options: ["Manager", "Source"], correct: 0, explanation: "Use a manager", track: "Intermediate" };
    expect(parseQuestionImport(JSON.stringify([q, q])).errors).toEqual(["Row 2: duplicate question"]);
  });
  it("flags a row whose correct answer does not exist", () => {
    expect(parseQuestionImport(JSON.stringify([{ prompt: "Q", options: ["A", "B"], correct: 3, explanation: "E", track: "T" }])).errors).toHaveLength(1);
  });
});