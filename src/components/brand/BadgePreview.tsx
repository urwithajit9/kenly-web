import { ShieldCheck } from "lucide-react";

// Honest wording: the badge says what happened, never "certified" or "verified competence".
export function BadgePreview({
  product = "Acme",
  track = "Expert",
  score = 88,
}: {
  product?: string;
  track?: string;
  score?: number;
}) {
  return (
    <div
      className="flex aspect-[1.7] w-full max-w-md flex-col justify-between rounded-lg border border-border bg-card p-6"
      aria-label={`Example badge: passed the ${track} track of ${product} with ${score}%`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-xs text-muted-foreground">devproof</span>
        <ShieldCheck className="size-8 text-success" aria-hidden />
      </div>
      <div>
        <p className="text-2xl font-semibold">{product}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Passed the {track} track · {score}%
        </p>
      </div>
      <div className="flex justify-between border-t border-border pt-3 font-mono text-xs">
        <span>SCORED ON THE SERVER</span>
        <span className="text-success">Valid ✓</span>
      </div>
    </div>
  );
}
