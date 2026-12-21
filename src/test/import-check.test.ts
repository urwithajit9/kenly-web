import { describe, expect, it } from "vitest";
import { checkImport, fixFor } from "@/lib/import-check";
import { SAMPLE_MD, TEMPLATE_CSV, TEMPLATE_JSON, TEMPLATE_MD } from "@/lib/question-templates";
import { contrastNote, signInWaitSeconds, slugify } from "@/lib/setup-helpers";
import { DNS_HOSTS, dnsCheckCommand } from "@/lib/dns-help";

const pool = [
  {
    question_text: "Where should `.env` be listed so that Git never commits it?",
    external_id: "old-1",
    status: "active",
  },
  { question_text: "Which command shows the history?", external_id: null, status: "active" },
];

describe("import check", () => {
  it("templates and the sample are valid question files", () => {
    for (const [name, text] of [
      ["t.md", TEMPLATE_MD],
      ["t.csv", TEMPLATE_CSV],
      ["t.json", TEMPLATE_JSON],
      ["s.md", SAMPLE_MD],
    ] as const) {
      const r = checkImport(text, name, []);
      expect(r.notQuestions, name).toBe(false);
      expect(r.issues, name).toEqual([]);
      expect(r.ready.length, name).toBeGreaterThan(0);
    }
    expect(checkImport(SAMPLE_MD, "s.md", []).byLevel).toEqual({
      Beginner: 2,
      Expert: 2,
      Master: 1,
    });
  });

  it("rejects a document that isn't a question file before listing row errors", () => {
    const plan = "# Kenly plan\n\n## 1. Goals\nShip it.\n\n## 2. Steps\nMore text.";
    const r = checkImport(plan, "evnx-modal-plan.md", []);
    expect(r.notQuestions).toBe(true);
    expect(r.issues).toEqual([]);
  });

  it("separates ready, updates, exact copies and issues, with a fix for each issue", () => {
    const md = [
      "## [Beginner] new-1\nWhat does `.gitignore` do?\n- [x] Lists paths Git ignores\n- [ ] Lists secrets",
      "## [Beginner]\nWhere should `.env` be listed so that Git never commits it?\n- [x] .gitignore\n- [ ] README",
      "## [Expert] old-1\nWhich file keeps `.env` out of Git commits?\n- [x] .gitignore\n- [ ] package.json",
      "## [Hard] bad-1\nA question with a wrong level?\n- [x] a\n- [ ] b",
      "## [Master] bad-2\nTwo correct answers?\n- [x] a\n- [x] b",
    ].join("\n\n");
    const r = checkImport(md, "q.md", pool);
    expect(r.ready.map((q) => q.external_id)).toEqual(["new-1", "old-1"]);
    expect(r.updates).toBe(1);
    expect(r.duplicates).toHaveLength(1);
    expect(r.issues.map((i) => i.row)).toEqual([4, 5]);
    expect(r.issues[0]!.fix).toMatch(/\[Beginner\]/);
    expect(r.issues[1]!.fix).toMatch(/exactly one/);
    expect(r.found).toBe(5);
  });

  it("explains a too-long Markdown question in terms of headings", () => {
    expect(fixFor("question text is longer than 2000 characters", "markdown")).toMatch(/heading/);
  });
});

describe("setup helpers", () => {
  it("derives the quiz address from the title", () => {
    expect(slugify("evnx in practice")).toBe("evnx-in-practice");
    expect(slugify("  Git: the essentials! ")).toBe("git-the-essentials");
    expect(slugify("Café & crème")).toBe("cafe-creme");
    expect(slugify("x")).toBe("");
  });

  it("notes whether white text reads on the brand colour", () => {
    expect(contrastNote("#B4461C")!.ok).toBe(true);
    expect(contrastNote("#E8652A")!.ok).toBe(false);
    expect(contrastNote("nope")).toBeNull();
  });

  it("reads Supabase's resend wait", () => {
    expect(
      signInWaitSeconds("For security purposes, you can only request this after 27 seconds."),
    ).toBe(27);
    expect(signInWaitSeconds("Invalid email")).toBeNull();
  });

  it("has DNS steps for the common hosts, naming the record _kenly", () => {
    expect(DNS_HOSTS.map((h) => h.id)).toEqual(
      expect.arrayContaining(["cloudflare", "vercel", "netlify", "route53"]),
    );
    expect(DNS_HOSTS.every((h) => h.steps.join(" ").includes("_kenly"))).toBe(true);
    expect(dnsCheckCommand("evnx.dev")).toBe("dig +short TXT _kenly.evnx.dev");
  });
});
