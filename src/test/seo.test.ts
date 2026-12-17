import { describe, expect, it } from "vitest";
import { buildRobots, buildSitemap, xmlEscape } from "@/lib/seo";

describe("sitemap", () => {
  it("lists static pages, listed quizzes and public badges", () => {
    const xml = buildSitemap("https://kenly.dev", {
      quizzes: [{ tenant: "acme", quiz: "env-mastery", updated_at: "2026-12-10T08:00:00Z" }],
      badges: [{ code: "kn_abcdefghijklmnopqrstuvwxyz", issued_at: "2026-12-11T08:00:00Z" }],
      walls: [{ tenant: "acme", updated_at: "2026-12-11T08:00:00Z" }],
    });
    expect(xml).toContain("<loc>https://kenly.dev/wall/acme</loc><lastmod>2026-12-11</lastmod>");
    expect(xml).toContain("<loc>https://kenly.dev/directory</loc>");
    expect(xml).toContain(
      "<loc>https://kenly.dev/q/acme/env-mastery</loc><lastmod>2026-12-10</lastmod>",
    );
    expect(xml).toContain("<loc>https://kenly.dev/verify/kn_abcdefghijklmnopqrstuvwxyz</loc>");
    expect(xml).not.toContain("/app");
  });
  it("still serves static pages when the API is down", () => {
    expect(buildSitemap("https://kenly.dev", null).match(/<url>/g)).toHaveLength(4);
  });
  it("escapes XML", () => expect(xmlEscape(`a&<"'>`)).toBe("a&amp;&lt;&quot;&apos;&gt;"));
});

describe("robots.txt", () => {
  it("keeps private surfaces out and points at the sitemap", () => {
    const txt = buildRobots("https://kenly.dev");
    for (const p of ["/app", "/badge/manage", "/privacy/confirm", "/embed/"])
      expect(txt).toContain(`Disallow: ${p}`);
    expect(txt).toContain("Sitemap: https://kenly.dev/sitemap.xml");
  });
});
