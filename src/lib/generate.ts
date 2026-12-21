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
