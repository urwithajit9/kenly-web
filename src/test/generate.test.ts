import { describe, expect, it } from "vitest";
import { formatElapsed, resumable, siteMismatch, stepPercent } from "@/lib/generate";
import type { GenerateJob } from "@/lib/repo";

describe("Generate from docs helpers", () => {
  const git = { title: "Git essentials", slug: "git-essentials" };
  const evnx = { title: "evnx CLI", slug: "evnx-cli" };

  it("warns when the site looks unrelated to the chosen quiz", () => {
    expect(siteMismatch("https://docs.evnx.dev", git, ["kenly.dev"])).toMatch(
      /Git essentials.*docs\.evnx\.dev/,
    );
    expect(siteMismatch("https://docs.evnx.dev", evnx, ["kenly.dev"])).toBeNull();
    // The product's own site never warns
    expect(siteMismatch("https://docs.acme.dev/guide", git, ["acme.dev"])).toBeNull();
    expect(siteMismatch("not a url", git, [])).toBeNull();
  });

  it("turns a step into a bar, or a spinner when it has no counts", () => {
    expect(
      stepPercent({ key: "collect", label: "Read", state: "active", done: 24, total: 96 }),
    ).toBe(25);
    expect(stepPercent({ key: "model", label: "Start", state: "active" })).toBeNull();
    expect(stepPercent({ key: "plan", label: "Plan", state: "done" })).toBe(100);
  });

  it("formats elapsed time", () => {
    expect(formatElapsed(42)).toBe("42 s");
    expect(formatElapsed(605)).toBe("10 min 05 s");
  });

  it("resumes only a recent running job", () => {
    const now = Date.parse("2026-12-22T10:00:00Z");
    const job = (status: GenerateJob["status"], minsAgo: number) =>
      ({
        id: status + minsAgo,
        status,
        created_at: new Date(now - minsAgo * 60_000).toISOString(),
      }) as GenerateJob;
    expect(resumable([job("done", 5), job("running", 20)], now)?.id).toBe("running20");
    expect(resumable([job("running", 500)], now)).toBeNull();
    expect(resumable([job("done", 1)], now)).toBeNull();
  });
});

import { runSummary } from "@/lib/generate";

describe("run summary", () => {
  it("says why drafts failed, most common first, and how long the run took", () => {
    const s = runSummary({
      passed: 0,
      drafted: 485,
      failures_by_check: { format: 3, excerpt: 485, literal: 71, duplicate: 14, rivals: 0 },
      warnings: ["Only 1 page(s) found at https://evnx.dev."],
      stopped: "the last round kept nothing, so no top-up was tried",
      timings: { collect_s: 4.6, plan_s: 37.8, draft_0_s: 66.3, verify_0_s: 0.4 },
    });
    expect(s.reasons).toBe(
      "quote not on the page 485 · answer's names not in the quote 71 · repeats a question 14 · badly formed 3",
    );
    expect(s.warnings).toHaveLength(1);
    expect(s.stopped).toMatch(/kept nothing/);
    expect(s.minutes).toBe(2);
    expect(runSummary({ timings: { total_s: 780 } }).minutes).toBe(13);
    expect(runSummary(null)).toMatchObject({
      passed: null,
      reasons: "",
      warnings: [],
      minutes: null,
    });
  });
});
