import { describe, expect, it } from "vitest";
import { shareLinks, shareText } from "@/lib/share";

const badge = {
  pageUrl: "https://kenly.dev/verify/kn_abcdefghijklmnopqrstuvwxyz",
  code: "kn_abcdefghijklmnopqrstuvwxyz",
  track: "Beginner",
  quizTitle: "evnx CLI & .env",
  scorePct: 100,
  issuedAt: "2026-12-17T23:30:00Z",
};

describe("badge share links", () => {
  it("say what happened, not a certification", () => {
    expect(shareText(badge)).toBe(
      "I passed the Beginner track of the evnx CLI & .env quiz on Kenly (100%).",
    );
  });

  it("open each composer filled in", () => {
    const l = shareLinks(badge);
    expect(new URL(l.linkedin).searchParams.get("url")).toBe(badge.pageUrl);
    const x = new URL(l.x);
    expect(x.host).toBe("x.com");
    expect(x.searchParams.get("text")).toBe(shareText(badge));
    expect(x.searchParams.get("url")).toBe(badge.pageUrl);
    const bsky = new URL(l.bluesky).searchParams.get("text")!;
    expect(bsky).toBe(`${shareText(badge)}\n${badge.pageUrl}`);
    expect([...bsky].length).toBeLessThanOrEqual(300);
  });

  it("fill LinkedIn's Add to profile form with the UTC issue date", () => {
    const p = new URL(shareLinks(badge).linkedinProfile).searchParams;
    expect(p.get("startTask")).toBe("CERTIFICATION_NAME");
    expect(p.get("name")).toBe("evnx CLI & .env: Beginner track (Kenly quiz)");
    expect(p.get("organizationName")).toBe("Kenly");
    expect([p.get("issueYear"), p.get("issueMonth")]).toEqual(["2026", "12"]);
    expect(p.get("certUrl")).toBe(badge.pageUrl);
    expect(p.get("certId")).toBe(badge.code);
  });
});
