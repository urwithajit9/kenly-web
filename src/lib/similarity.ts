// Trigram similarity matching Postgres pg_trgm's similarity(): lower-case words of letters and
// digits, each padded with two spaces in front and one behind, compared as sets of trigrams.
// The database uses the same measure (similar_questions, threshold 0.8).
export const NEAR_DUPLICATE = 0.8;

const normalise = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();

export function trigrams(text: string): Set<string> {
  const out = new Set<string>();
  for (const word of text.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
    if (!word) continue;
    const padded = `  ${word} `;
    for (let i = 0; i + 3 <= padded.length; i++) out.add(padded.slice(i, i + 3));
  }
  return out;
}

export function similarity(a: string, b: string): number {
  const ta = trigrams(a);
  const tb = trigrams(b);
  if (!ta.size || !tb.size) return 0;
  let shared = 0;
  for (const t of ta) if (tb.has(t)) shared++;
  return shared / (ta.size + tb.size - shared);
}

export interface NearDuplicate {
  text: string;
  similarTo: string;
  score: number;
}

/** Pairs at or above the threshold: incoming against the pool and against each other. */
export function findNearDuplicates(
  incoming: string[],
  pool: string[],
  threshold = NEAR_DUPLICATE,
): NearDuplicate[] {
  const found: NearDuplicate[] = [];
  const poolSets = pool.map((p) => ({ text: p, grams: trigrams(p) }));
  const seen: { text: string; grams: Set<string> }[] = [];
  const score = (a: Set<string>, b: Set<string>) => {
    if (!a.size || !b.size) return 0;
    let shared = 0;
    for (const t of a) if (b.has(t)) shared++;
    return shared / (a.size + b.size - shared);
  };
  for (const text of incoming) {
    const grams = trigrams(text);
    let best: NearDuplicate | null = null;
    for (const other of [...poolSets, ...seen]) {
      // Exact duplicates (same normalised text) are already refused by the upload and the database.
      if (normalise(other.text) === normalise(text)) continue;
      const s = score(grams, other.grams);
      if (s >= threshold && (!best || s > best.score))
        best = { text, similarTo: other.text, score: s };
    }
    if (best) found.push(best);
    seen.push({ text, grams });
  }
  return found;
}
