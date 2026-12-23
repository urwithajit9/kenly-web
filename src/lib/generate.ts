import type { GenerateJob, GenerateStep } from "@/lib/repo";

/** Words of a host or title that say what it is about ("docs.evnx.dev" → evnx). */
const NOISE = new Set([
  "www",
  "docs",
  "doc",
  "dev",
  "com",
  "org",
  "io",
  "net",
  "app",
  "the",
  "and",
  "essentials",
  "quiz",
  "cli",
  "basics",
]);
const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !NOISE.has(w));

/**
 * A warning when the docs address looks unrelated to the quiz chosen in the Quiz menu: the address
 * isn't on the product's own site, and it shares no word with the quiz's title or address. Generating
 * evnx questions into "Git essentials" is the mistake this catches. It only warns; the run is allowed.
 */
export function siteMismatch(
  url: string,
  quiz: { title: string; slug: string },
  productHosts: string[],
): string | null {
  let host: string;
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
  const own = productHosts.some((h) => {
    const b = h.toLowerCase().replace(/^www\./, "");
    return b && (host === b || host.endsWith(`.${b}`));
  });
  if (own) return null;
  const quizWords = new Set([...words(quiz.title), ...words(quiz.slug)]);
  if (!quizWords.size || words(host).some((w) => quizWords.has(w))) return null;
  return `This run is for “${quiz.title}”, but ${host} doesn't look related. If you meant another quiz, choose it in the Quiz menu first.`;
}

/** 0–100 for a step with counts, or null when it has none (shown as a spinner). */
export function stepPercent(s: GenerateStep): number | null {
  if (s.state === "done") return 100;
  if (!s.total) return null;
  return Math.max(0, Math.min(100, Math.round(((s.done ?? 0) / s.total) * 100)));
}

export function formatElapsed(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
}

/** The newest run worth showing on open: one still running, started in the last 3 hours. */
export function resumable(jobs: GenerateJob[], now = Date.now()): GenerateJob | null {
  const j = jobs.find((x) => x.status === "running");
  return j && now - new Date(j.created_at).getTime() < 3 * 3600_000 ? j : null;
}

/** What each check means for someone reading the result, most common first. */
const CHECK_WORDS: Record<string, string> = {
  format: "badly formed",
  reference: "link not on the site",
  excerpt: "quote not on the page",
  literal: "answer's names not in the quote",
  stable: "will go out of date",
  neutral: "names a product",
  duplicate: "repeats a question",
  second_answer: "a second reading disagreed",
  evidence: "quote doesn't give the answer",
  rivals: "another page makes a wrong option right",
};

export type RunSummary = {
  passed: number | null;
  drafted: number | null;
  /** "quote not on the page 318 · repeats a question 14", the four most common reasons */
  reasons: string;
  warnings: string[];
  stopped: string;
  /** How long the run itself took, from its own timings (not when someone opened it). */
  minutes: number | null;
};

export function runSummary(report: unknown): RunSummary {
  const r = (report ?? {}) as {
    passed?: number;
    drafted?: number;
    failures_by_check?: Record<string, number>;
    warnings?: unknown;
    stopped?: unknown;
    timings?: Record<string, number>;
  };
  const reasons = Object.entries(r.failures_by_check ?? {})
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k, n]) => `${CHECK_WORDS[k] ?? k.replace(/_/g, " ")} ${n}`)
    .join(" · ");
  const t = r.timings ?? {};
  const total =
    typeof t["total_s"] === "number"
      ? t["total_s"]
      : Object.entries(t).reduce((s, [k, v]) => (k.endsWith("_s") ? s + v : s), 0) || null;
  return {
    passed: typeof r.passed === "number" ? r.passed : null,
    drafted: typeof r.drafted === "number" ? r.drafted : null,
    reasons,
    warnings: Array.isArray(r.warnings)
      ? r.warnings.filter((w): w is string => typeof w === "string")
      : [],
    stopped: typeof r.stopped === "string" ? r.stopped : "",
    minutes: total === null ? null : Math.max(1, Math.round(total / 60)),
  };
}

/** Status checks that may fail in a row before the panel says so: one blip shouldn't show an error. */
export const QUIET_FAILURES = 3;
