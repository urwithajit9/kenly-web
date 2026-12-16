import { describe, expect, it } from "vitest";
import { findNearDuplicates, similarity } from "@/lib/similarity";

// Expected values were computed with Postgres pg_trgm similarity() on the same strings.
describe("similarity matches pg_trgm", () => {
  it.each([
    [
      "Which file should never be committed to Git?",
      "Which file should never be committed into git",
      0.875,
    ],
    ["What is .env.example for?", "What is the purpose of .env.example?", 0.5],
    ["abc", "xyz", 0],
    ["Hello, World!", "hello world", 1],
    [
      "Where should production API secrets be stored?",
      "Where should API secrets for production be kept?",
      0.7169811,
    ],
  ])("%s ~ %s", (a, b, expected) => {
    expect(similarity(a, b)).toBeCloseTo(expected, 5);
  });
});

describe("findNearDuplicates", () => {
  const pool = ["Which file should never be committed to Git?"];
  it("flags near matches against the pool and inside the upload", () => {
    const found = findNearDuplicates(
      [
        "Which file should never be committed into git",
        "How do you comment in a .env file?",
        "How do you comment in a .env file ?",
      ],
      pool,
    );
    expect(found.map((f) => f.similarTo)).toEqual([pool[0], "How do you comment in a .env file?"]);
    expect(found[1]?.score).toBe(1);
  });
  it("ignores exact duplicates, which the database already refuses", () => {
    expect(findNearDuplicates(pool, pool)).toEqual([]);
  });
});
