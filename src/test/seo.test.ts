import { describe, expect, it } from "vitest";
import { buildRobots, buildSitemap, xmlEscape } from "@/lib/seo";

describe("sitemap", () => {
  it("lists static pages, listed quizzes and public badges", () => {
    const xml = buildSitemap("https://devproof.dev", {
      quizzes: [{ tenant: "acme", quiz: "env-mastery", updated_at: "2026-12-10T08:00:00Z" }],
      badges: [{ code: "dp_abcdefghijklmnopqrstuvwxyz", issued_at: "2026-12-11T08:00:00Z" }],
    });
    expect(xml).toContain("<loc>https://devproof.dev/directory</loc>");
    expect(xml).toContain(
      "<loc>https://devproof.dev/q/acme/env-mastery</loc><lastmod>2026-12-10</lastmod>",
    );
    expect(xml).toContain("<loc>https://devproof.dev/verify/dp_abcdefghijklmnopqrstuvwxyz</loc>");
    expect(xml).not.toContain("/app");
  });
  it("still serves static pages when the API is down", () => {
    expect(buildSitemap("https://devproof.dev", null).match(/<url>/g)).toHaveLength(4);
  });
  it("escapes XML", () => expect(xmlEscape(`a&<"'>`)).toBe("a&amp;&lt;&quot;&apos;&gt;"));
});

describe("robots.txt", () => {
  it("keeps private surfaces out and points at the sitemap", () => {
    const txt = buildRobots("https://devproof.dev");
    for (const p of ["/app", "/badge/manage", "/privacy/confirm", "/embed/"])
      expect(txt).toContain(`Disallow: ${p}`);
    expect(txt).toContain("Sitemap: https://devproof.dev/sitemap.xml");
  });
});
