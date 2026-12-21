import { Check, Circle, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { formatElapsed, stepPercent } from "@/lib/generate";
import type { GenerateJob } from "@/lib/repo";

/** The run's five steps, each with its state, its counts and a bar where there are counts. */
export function GenerateSteps({ job, elapsed }: { job: GenerateJob; elapsed: number }) {
  const steps = job.progress?.steps ?? [];
  return (
    <div className="mt-4 space-y-3" role="status" aria-live="polite">
      <p className="text-sm">
        Generating from <span className="font-mono">{job.url}</span> ·{" "}
        <span className="tabular-nums">{formatElapsed(elapsed)}</span>
      </p>
      {steps.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Starting…
        </p>
      ) : (
        <ol className="space-y-3">
          {steps.map((s) => {
            const pct = stepPercent(s);
            return (
              <li key={s.key} className="grid grid-cols-[1.25rem_1fr] gap-x-3">
                <span className="mt-0.5" aria-hidden>
                  {s.state === "done" ? (
                    <Check className="size-4 text-primary" />
                  ) : s.state === "active" ? (
                    <Loader2 className="size-4 animate-spin text-primary" />
                  ) : (
                    <Circle className="size-3.5 text-muted-foreground/50" />
                  )}
                </span>
                <div className={s.state === "waiting" ? "text-muted-foreground" : ""}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className={s.state === "active" ? "font-medium" : ""}>{s.label}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {s.total ? `${s.done ?? 0} / ${s.total}` : ""}
                      {s.note ? `${s.total ? " · " : ""}${s.note}` : ""}
                    </span>
                  </div>
                  {s.state === "active" && pct !== null && (
                    <Progress
                      value={pct}
                      className="mt-1.5 h-1.5"
                      aria-label={`${s.label}: ${pct}%`}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <p className="text-xs text-muted-foreground">
        The first run of the day is the slowest while the model starts. You can leave this page: the
        run continues, and it's listed under Recent runs.
      </p>
    </div>
  );
}
