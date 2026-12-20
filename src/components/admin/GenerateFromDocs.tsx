import { useEffect, useRef, useState } from "react";
import { Sparkles, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { repo, type GenerateJob } from "@/lib/repo";
import { errorText } from "@/lib/use-repo";

const POLL_MS = 15_000;

/**
 * Plan 7 phase B: draft questions from a docs site. kenly-qgen reads the site, drafts questions with
 * their source, and checks each one; the drafts come back here as editable Markdown. Nothing is added
 * to the bank until the person has read them and clicks Import.
 */
export function GenerateFromDocs({
  quizId,
  defaultUrl,
  onImport,
}: {
  quizId: string;
  defaultUrl: string;
  onImport: (markdown: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(defaultUrl);
  const [kind, setKind] = useState<"tool" | "domain">("tool");
  const [counts, setCounts] = useState<[number, number, number]>([5, 8, 10]);
  const [job, setJob] = useState<GenerateJob | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);
  useEffect(() => setUrl((u) => u || defaultUrl), [defaultUrl]);

  function follow(id: string) {
    window.clearInterval(timer.current);
    const tick = async () => {
      try {
        const j = await repo.getGeneration(id);
        setJob(j);
        if (j.status !== "running") {
          window.clearInterval(timer.current);
          if (j.markdown) setDraft(j.markdown);
        }
      } catch (e) {
        window.clearInterval(timer.current);
        setError(errorText(e));
      }
    };
    timer.current = window.setInterval(tick, POLL_MS);
  }

  async function start() {
    setError("");
    setBusy(true);
    try {
      const j = await repo.startGeneration(quizId, { url: url.trim(), kind, counts });
      setJob(j);
      setDraft("");
      follow(j.id);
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

  if (!open)
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Sparkles /> Generate from docs
      </Button>
    );

  const passed = (job?.report as { passed?: number; drafted?: number } | null) ?? null;
  return (
    <section className="mb-6 w-full rounded-lg border border-border p-4" aria-labelledby="gen-h">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="gen-h" className="font-semibold">
            Generate from docs
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Reads your docs site, drafts questions with a link to the section each comes from, and
            checks every one (the quote is on the page, a second reading agrees on the answer, no
            repeats). You review and edit the drafts before anything is added.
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
          <Button onClick={start} disabled={busy || !url.startsWith("https://")}>
            <Sparkles /> Start
          </Button>
          <p className="text-xs text-muted-foreground">
            Up to 5 runs a day. A run takes about 5 minutes.
          </p>
        </div>
      )}

      {job?.status === "running" && (
        <p className="mt-4 text-sm" role="status">
          Reading {job.url} and drafting… This page checks every 15 seconds; you can leave and come
          back.
        </p>
      )}
      {job?.status === "failed" && (
        <p className="mt-4 text-sm text-destructive" role="alert">
          The run failed: {job.error ?? "unknown error"}.{" "}
          <button className="underline" onClick={() => setJob(null)}>
            Try again
          </button>
        </p>
      )}
      {job?.status === "done" && (
        <div className="mt-4 space-y-3">
          <p className="text-sm" role="status">
            {passed?.passed ?? "Some"} draft{passed?.passed === 1 ? "" : "s"} passed the checks
            {passed?.drafted ? ` (of ${passed.drafted})` : ""}. Read each one against its link, fix
            or delete what is wrong, then import.
          </p>
          <Textarea
            aria-label="Draft questions (Markdown)"
            className="min-h-[360px] font-mono text-xs"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <div className="flex gap-2">
            <Button onClick={importDraft} disabled={busy || !draft.trim()}>
              Import reviewed questions
            </Button>
            <Button variant="ghost" onClick={() => (setJob(null), setDraft(""))}>
              Discard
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
