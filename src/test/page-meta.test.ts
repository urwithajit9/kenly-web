import { describe, expect, it } from "vitest";
import { pageMeta } from "@/lib/page-meta";

describe("page meta", () => {
  it("gives every page Kenly's preview image unless it has its own", () => {
    const m = pageMeta("Quiz", "A quiz").meta;
    expect(m).toContainEqual({
      property: "og:image",
      content: expect.stringMatching(/\/og\.png$/),
    });
    expect(m).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
    const badge = pageMeta(
      "Badge",
      "A badge",
      false,
      "https://api.kenly.dev/v1/verify/kn_x/badge.png",
    ).meta;
    expect(badge).toContainEqual({
      property: "og:image",
      content: "https://api.kenly.dev/v1/verify/kn_x/badge.png",
    });
  });
});
