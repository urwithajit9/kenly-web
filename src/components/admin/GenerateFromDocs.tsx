import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Sparkles, Square } from "lucide-react";
import { GenerateSteps } from "./GenerateSteps";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { QUIET_FAILURES, resumable, runSummary, siteMismatch } from "@/lib/generate";
import { repo, type GenerateJob } from "@/lib/repo";
import { errorText } from "@/lib/use-repo";

const POLL_MS = 5_000;
/** While a run is going and the form is showing, Recent runs refreshes this often (the API asks Modal). */
const LIST_MS = 20_000;

/**
 * Plan 7 phase B: draft questions from a docs site. kenly-qgen reads the site, drafts questions with
 * their source, and checks each one; the drafts come back here as editable Markdown. Nothing is added
 * to the bank until the person has read them and clicks Import.
 *
 * A run belongs to the quiz chosen in the Quiz menu, so the panel names that quiz, warns when the
 * address looks unrelated, and lists the quiz's recent runs: a reload or a quiz switch never loses one.
 */
export function GenerateFromDocs({
  quiz,
  defaultUrl,
  productHosts,
  onImport,
  onOpen,
}: {
  quiz: { id: string; title: string; slug: string };
  defaultUrl: string;
  productHosts: string[];
  onImport: (markdown: string) => Promise<void>;
  /** Called when the panel opens, so the page can clear messages from other actions. */
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(defaultUrl);
  const [kind, setKind] = useState<"tool" | "domain">("tool");
  const [counts, setCounts] = useState<[number, number, number]>([5, 8, 10]);
  const [fresh, setFresh] = useState(false);
  const [job, setJob] = useState<GenerateJob | null>(null);
  const [recent, setRecent] = useState<GenerateJob[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [lostTouch, setLostTouch] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const clock = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearInterval(timer.current);
      window.clearInterval(clock.current);
    },
    [],
  );
  useEffect(() => setUrl((u) => u || defaultUrl), [defaultUrl]);

  // On load: the quiz's recent runs, and pick up one that is still going (after a reload, say).
  useEffect(() => {
    let live = true;
    repo
      .listGenerations(quiz.id)
      .then((jobs) => {
        if (!live) return;
        setRecent(jobs);
        const going = resumable(jobs);
        if (going) {
          setOpen(true);
          show(going);
        }
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz.id]);

  // Recent runs refresh themselves while one of them is still running.
  const anyRunning = recent.some((r) => r.status === "running");
  useEffect(() => {
    if (!open || job || !anyRunning) return;
    const id = window.setInterval(() => {
      repo
        .listGenerations(quiz.id)
        .then(setRecent)
        .catch(() => undefined);
    }, LIST_MS);
    return () => window.clearInterval(id);
  }, [open, job, anyRunning, quiz.id]);

  function tickClock(j: GenerateJob) {
    window.clearInterval(clock.current);
    const base = new Date(j.created_at).getTime();
    const tick = () => setElapsed((Date.now() - base) / 1000);
    tick();
    if (j.status === "running") clock.current = window.setInterval(tick, 1000);
  }

  function show(j: GenerateJob) {
    setJob(j);
    setError("");
    tickClock(j);
    if (j.status === "running") follow(j.id);
    else if (j.markdown) setDraft(j.markdown);
    else if (j.status === "done") void open_(j.id);
  }

  async function open_(id: string) {
    try {
      const j = await repo.getGeneration(id);
      setJob(j);
      if (j.markdown) setDraft(j.markdown);
    } catch (e) {
      setError(errorText(e));
    }
  }

  function follow(id: string) {
    window.clearInterval(timer.current);
    let misses = 0;
    const tick = async () => {
      try {
        const j = await repo.getGeneration(id);
        misses = 0;
        setLostTouch(false);
        setJob(j);
        if (j.status !== "running") {
          window.clearInterval(timer.current);
          window.clearInterval(clock.current);
          if (j.markdown) setDraft(j.markdown);
          setRecent((r) => [j, ...r.filter((x) => x.id !== j.id)]);
        }
      } catch (e) {
        // A single failed check is usually a network blip, and the run on Modal carries on regardless:
        // keep checking, and only say something after a few misses in a row.
        misses += 1;
        if (misses >= QUIET_FAILURES) setLostTouch(true);
        if (misses >= QUIET_FAILURES * 4) {
          window.clearInterval(timer.current);
          setError(`${errorText(e)} The run continues; it will be listed under Recent runs.`);
        }
      }
    };
    void tick();
    timer.current = window.setInterval(tick, POLL_MS);
  }

  async function start() {
    setError("");
    setBusy(true);
    try {
      const j = await repo.startGeneration(quiz.id, { url: url.trim(), kind, counts, fresh });
      setDraft("");
      setRecent((r) => [j, ...r]);
      show(j);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }

  async function importDraft() {
    setBusy(true);
    try {
      await onImport(draft);
      setJob(null);
      setDraft("");
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  function back() {
    window.clearInterval(timer.current);
    window.clearInterval(clock.current);
    setLostTouch(false);
    setJob(null);
    setDraft("");
    repo
      .listGenerations(quiz.id)
      .then(setRecent)
      .catch(() => undefined);
  }

  if (!open)
    return (
      <Button
        variant="outline"
        onClick={() => {
          setOpen(true);
          onOpen?.();
        }}
      >
        <Sparkles /> Generate from docs
      </Button>
    );

  const warning = siteMismatch(url.trim(), quiz, productHosts);
  const summary = runSummary(job?.report);
  const runningNow = recent.find((r) => r.status === "running");
  return (
    <section className="mb-6 w-full rounded-lg border border-border p-4" aria-labelledby="gen-h">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="gen-h" className="font-semibold">
            Generate from docs{" "}
            <span className="font-normal text-muted-foreground">for {quiz.title}</span>
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Reads your docs site, drafts questions with a link to the section each comes from, and
            checks every one: the quote is on the page and states the answer, a second reading
            agrees, no repeats. You review and edit the drafts before anything is added.
          </p>
        </div>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setOpen(false)}>
          <Square className="rotate-45" />
        </Button>
      </div>

      {!job && (
        <div className="mt-4 space-y-3">
          <label className="block text-sm">
            Docs address (one of your workspace's sites)
            <Input
              className="mt-2"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://docs.example.com"
            />
          </label>
          {warning && (
            <p
              className="flex items-start gap-2 text-sm text-amber-600 dark:text-amber-400"
              role="alert"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {warning}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-4">
            <label className="block text-sm">
              Kind
              <select
                className="tap mt-2 w-full rounded-md border border-input bg-background px-3"
                value={kind}
                onChange={(e) => setKind(e.target.value as "tool" | "domain")}
              >
                <option value="tool">About my product</option>
                <option value="domain">About the topic (no product names)</option>
              </select>
            </label>
            {(["Beginner", "Expert", "Master"] as const).map((lvl, i) => (
              <label key={lvl} className="block text-sm">
                {lvl}
                <Input
                  className="mt-2"
                  type="number"
                  min={0}
                  max={60}
                  value={counts[i]}
                  onChange={(e) => {
                    const next = [...counts] as [number, number, number];
                    next[i] = Math.max(0, Math.min(60, Number(e.target.value) || 0));
                    setCounts(next);
                  }}
                />
              </label>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={fresh} onChange={(e) => setFresh(e.target.checked)} />
            Fetch a fresh copy of the site
            <span className="text-xs text-muted-foreground">
              (otherwise pages unchanged since a run in the last 24 h are reused)
            </span>
          </label>
          <Button onClick={start} disabled={busy || !!runningNow || !url.startsWith("https://")}>
            <Sparkles /> Start for {quiz.title}
          </Button>
          {runningNow && (
            <p className="text-sm text-muted-foreground" role="status">
              A run for this quiz is still going ({runningNow.url.replace(/^https:\/\//, "")}). Runs
              share one model, so a second would slow both down: wait for it, or{" "}
              <button className="underline" onClick={() => show(runningNow)}>
                follow it
              </button>
              .
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            Up to 5 runs a day. A run usually takes 5–15 minutes; the first of the day is the
            slowest.
          </p>
          {recent.length > 0 && (
            <div className="border-t border-border pt-3">
              <h3 className="mb-2 text-sm font-medium">Recent runs</h3>
              <ul className="space-y-1 text-sm">
                {recent.slice(0, 5).map((r) => {
                  const rep = runSummary(r.report);
                  return (
                    <li key={r.id} className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-muted-foreground">
                        {new Date(r.created_at).toLocaleString()} ·{" "}
                        <span className="font-mono">{r.url.replace(/^https:\/\//, "")}</span> ·{" "}
                        {r.status === "running"
                          ? "running"
                          : r.status === "failed"
                            ? `failed${r.error ? `: ${r.error}` : ""}`
                            : `${rep.passed ?? "?"} of ${rep.drafted ?? "?"} kept`}
                        {r.status === "done" &&
                          rep.minutes !== null &&
                          ` · took ${rep.minutes} min`}
                        {r.status === "done" && rep.passed === 0 && rep.reasons && (
                          <span className="block text-xs">Rejected: {rep.reasons}</span>
                        )}
                      </span>
                      {r.status !== "failed" && (
                        <Button variant="ghost" size="sm" onClick={() => show(r)}>
                          {r.status === "running" ? "Follow" : "Open"}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {job?.status === "running" && (
        <>
          <GenerateSteps job={job} elapsed={elapsed} />
          {lostTouch && (
            <p className="mt-2 text-xs text-muted-foreground" role="status">
              Can't reach Kenly at the moment; still trying. The run itself carries on.
            </p>
          )}
          <Button variant="ghost" size="sm" className="mt-2" onClick={back}>
            Back
          </Button>
        </>
      )}
      {job?.status === "failed" && (
        <p className="mt-4 text-sm text-destructive" role="alert">
          The run failed: {job.error ?? "unknown error"}.{" "}
          <button className="underline" onClick={back}>
            Back
          </button>
        </p>
      )}
      {job?.status === "done" && (
        <div className="mt-4 space-y-3">
          <p className="text-sm" role="status">
            {summary.passed ?? "Some"} draft{summary.passed === 1 ? "" : "s"} passed the checks
            {summary.drafted ? ` (of ${summary.drafted})` : ""}
            {summary.minutes !== null ? `, in ${summary.minutes} min` : ""}.{" "}
            {summary.passed === 0
              ? "Nothing to import from this run."
              : `Read each one against its link, fix or delete what is wrong, then import into ${quiz.title}.`}
          </p>
          {summary.reasons && (
            <p className="text-xs text-muted-foreground">Rejected: {summary.reasons}.</p>
          )}
          {summary.stopped && (
            <p className="text-xs text-muted-foreground">Stopped early: {summary.stopped}.</p>
          )}
          {summary.warnings.map((w) => (
            <p
              key={w}
              className="flex items-start gap-2 text-sm text-amber-600 dark:text-amber-400"
              role="alert"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {w}
            </p>
          ))}
          {summary.passed !== 0 && (
            <Textarea
              aria-label="Draft questions (Markdown)"
              className="min-h-[360px] font-mono text-xs"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          )}
          <div className="flex gap-2">
            {summary.passed !== 0 && (
              <Button onClick={importDraft} disabled={busy || !draft.trim()}>
                Import reviewed questions
              </Button>
            )}
            <Button variant="ghost" onClick={back}>
              Back
            </Button>
          </div>
        </div>
      )}
      {error && (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
