import { describe, expect, it } from "vitest";
import { Route } from "@/routes/q.$tenant.$quiz";

// A host's link to a hosted quiz: ?host=evnx&return=https://evnx.dev/docs (plan 6).
// The API decides whether the host and return address are accepted; the page only passes them on.
describe("hosted quiz link", () => {
  const parse = Route.options.validateSearch as (s: Record<string, unknown>) => {
    host?: string;
    return?: string;
  };

  it("keeps a host slug and a return address", () => {
    expect(parse({ host: "evnx", return: "https://evnx.dev/docs" })).toEqual({
      host: "evnx",
      return: "https://evnx.dev/docs",
    });
  });

  it("drops a malformed host or an over-long return address", () => {
    expect(parse({ host: "Evil Host", return: "https://evnx.dev" }).host).toBeUndefined();
    expect(
      parse({ host: "evnx", return: `https://evnx.dev/${"x".repeat(600)}` }).return,
    ).toBeUndefined();
    expect(parse({})).toEqual({ host: undefined, return: undefined });
  });
});
