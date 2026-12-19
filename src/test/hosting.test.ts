import { describe, expect, it } from "vitest";
import { checkPlacement, embedSnippet, EMPTY_PLACEMENT, hostedLink } from "@/lib/hosting";
import { normaliseWebsite } from "@/lib/website";

describe("hosting", () => {
  const ok = {
    ...EMPTY_PLACEMENT,
    quiz_id: "q1",
    headline: "Try evnx",
    cta_label: "Docs",
    cta_value: "https://docs.evnx.dev",
  };

  it("accepts a link card and trims it", () => {
    const r = checkPlacement({ ...ok, headline: "  Try evnx ", body: "  " });
    expect(r.input).toMatchObject({ headline: "Try evnx", body: null, cta_type: "link" });
  });

  it("takes a command as-is but wants https for links", () => {
    expect(
      checkPlacement({
        ...ok,
        cta_type: "command",
        cta_value: "curl -fsSL https://evnx.dev/install.sh | bash",
      }).input,
    ).toBeTruthy();
    expect(checkPlacement({ ...ok, cta_value: "http://evnx.dev" }).errors.cta_value).toBeTruthy();
    expect(
      checkPlacement({ ...ok, cta_value: "javascript:alert(1)" }).errors.cta_value,
    ).toBeTruthy();
  });

  it("refuses a missing quiz, too many next badges and the quiz as its own next badge", () => {
    expect(checkPlacement({ ...ok, quiz_id: "" }).errors.quiz_id).toBeTruthy();
    expect(
      checkPlacement({ ...ok, next_quiz_ids: ["a", "b", "c", "d"] }).errors.next_quiz_ids,
    ).toBeTruthy();
    expect(checkPlacement({ ...ok, next_quiz_ids: ["q1"] }).errors.next_quiz_ids).toMatch(
      /own next/,
    );
  });

  it("builds the hosted link and the embed snippet", () => {
    expect(
      hostedLink("https://kenly.dev/", "kenly/env-and-secrets", "evnx", "https://evnx.dev"),
    ).toBe("https://kenly.dev/q/kenly/env-and-secrets?host=evnx&return=https%3A%2F%2Fevnx.dev");
    expect(embedSnippet("https://cdn.kenly.dev/widget.js", "kenly/evnx-cli", "evnx")).toContain(
      '<kenly-quiz quiz="kenly/evnx-cli" host="evnx"',
    );
  });
});

describe("product website at signup", () => {
  it("adds https and lowercases", () => {
    expect(normaliseWebsite("Evnx.dev")?.href).toBe("https://evnx.dev/");
    expect(normaliseWebsite("https://docs.evnx.dev/start")?.origin).toBe("https://docs.evnx.dev");
  });
  it("refuses local and junk addresses", () => {
    for (const v of ["", "localhost:3000", "not a url", "http://127.0.0.1"])
      expect(normaliseWebsite(v)).toBeNull();
  });
});
