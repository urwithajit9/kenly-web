import type { NearDuplicate } from "@/lib/similarity";

/** Review list for questions that are worded almost the same (pg_trgm similarity 0.8 or more). */
export function NearDuplicates({
  items,
  onDismiss,
}: {
  items: NearDuplicate[];
  onDismiss: () => void;
}) {
  if (!items.length) return null;
  return (
    <section
      aria-labelledby="near-dupes"
      className="mb-4 border-l-2 border-primary bg-muted p-4 text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="near-dupes" className="font-semibold">
          {items.length} possible near-duplicate{items.length === 1 ? "" : "s"} to review
        </h2>
        <button type="button" className="text-accent-text underline" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
      <p className="mt-1 text-muted-foreground">
        These were kept. Similar wording lets people learn answers from one attempt, so reword or
        retire one of each pair.
      </p>
      <ul className="mt-3 max-h-72 space-y-3 overflow-auto">
        {items.map((d, i) => (
          <li key={i}>
            <p>{d.text}</p>
            <p className="text-muted-foreground">
              {Math.round(d.score * 100)}% similar to: {d.similarTo}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
