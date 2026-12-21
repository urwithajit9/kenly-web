import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Download,
  FileUp,
  Loader2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { checkImport, type ImportCheck } from "@/lib/import-check";
import { SAMPLE_MD, TEMPLATE_CSV, TEMPLATE_JSON, TEMPLATE_MD } from "@/lib/question-templates";
import type { UploadQuestion } from "@/lib/shared/upload";
import { errorText } from "@/lib/use-repo";

type Pool = { question_text: string; external_id: string | null; status: string }[];
type Stage = "choose" | "checking" | "summary" | "importing" | "done";
const STEPS = [
  "Read the file",
  "Find the format",
  "Read the questions",
  "Check each question",
  "Compare with your bank",
];
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/**
 * Import questions from a file, with nothing saved until the person has seen what's in it:
 * templates and a sample to start from, a short format guide, then a step-by-step check and a summary
 * (found, ready, with issues, duplicates, similar), and only then "Import N ready questions".
 */
export function ImportDialog({
  quizTitle,
  pool,
  onImport,
  onOpen,
}: {
  quizTitle: string;
  pool: Pool;
  onImport: (
    qs: UploadQuestion[],
  ) => Promise<{ inserted: number; updated: number; errors: string[] }>;
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [stage, setStage] = useState<Stage>("choose");
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [check, setCheck] = useState<ImportCheck | null>(null);
  const [result, setResult] = useState<{
    inserted: number;
    updated: number;
    errors: string[];
  } | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function reset() {
    setStage("choose");
    setStep(0);
    setFile(null);
    setCheck(null);
    setResult(null);
    setError("");
    if (input.current) input.current.value = "";
  }

  async function read(f?: File) {
    if (!f) return;
    reset();
    setFile({ name: f.name, size: f.size });
    setStage("checking");
    // The checks are instant; a short pause per step lets people see what was checked.
    const text = await f.text();
    for (let i = 0; i < STEPS.length; i++) {
      setStep(i);
      await pause(180);
    }
    setCheck(checkImport(text, f.name, pool));
    setStep(STEPS.length);
    setStage("summary");
  }

  async function doImport() {
    if (!check?.ready.length) return;
    setStage("importing");
    try {
      setResult(await onImport(check.ready));
      setStage("done");
    } catch (e) {
      setError(errorText(e));
      setStage("summary");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          reset();
          onOpen?.();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload /> Import questions
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import questions into {quizTitle}</DialogTitle>
          <DialogDescription>
            Markdown, CSV or JSON. Every question is checked first; nothing is saved until you
            confirm.
          </DialogDescription>
        </DialogHeader>

        {stage === "choose" && (
          <div className="space-y-5">
            <label
              className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border p-6 text-center text-sm hover:border-primary"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void read(e.dataTransfer.files[0]);
              }}
            >
              <FileUp className="size-6 text-primary" aria-hidden />
              <span className="font-medium">Choose a file, or drop it here</span>
              <span className="text-xs text-muted-foreground">
                .md, .csv or .json · up to 500 questions
              </span>
              <input
                ref={input}
                type="file"
                className="sr-only"
                accept=".json,.csv,.md,.markdown,text/markdown,text/csv,application/json"
                aria-label="Question file"
                onChange={(e) => void read(e.target.files?.[0])}
              />
            </label>
            <div>
              <p className="mb-2 text-sm font-medium">Start from a template</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => download("questions-template.md", TEMPLATE_MD, "text/markdown")}
                >
                  <Download /> Markdown
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => download("questions-template.csv", TEMPLATE_CSV, "text/csv")}
                >
                  <Download /> CSV
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    download("questions-template.json", TEMPLATE_JSON, "application/json")
                  }
                >
                  <Download /> JSON
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => download("questions-sample.md", SAMPLE_MD, "text/markdown")}
                >
                  <Download /> Sample with 5 questions
                </Button>
              </div>
            </div>
            <details className="rounded-lg border border-border px-4 py-3 text-sm">
              <summary className="cursor-pointer font-medium">What a question needs</summary>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                <li>A level: Beginner, Expert or Master.</li>
                <li>The question, 5 to 2000 characters.</li>
                <li>
                  2 to 6 options, all different, with exactly one correct (Markdown:{" "}
                  <code>- [x]</code>; CSV/JSON: <code>correct_index</code> from 0).
                </li>
                <li>
                  Optional: an explanation (shown after answering), a hook (a pointer to learn
                  more), up to 5 topics like <code>env, secrets</code>.
                </li>
                <li>
                  An id is optional but recommended: importing the same id again{" "}
                  <strong>updates</strong> that question instead of adding a copy.
                </li>
                <li>
                  Exact copies of a question already in the bank are left out; near-copies are
                  flagged for a look.
                </li>
              </ul>
            </details>
          </div>
        )}

        {(stage === "checking" ||
          stage === "summary" ||
          stage === "importing" ||
          stage === "done") &&
          file && (
            <div className="space-y-5">
              <p className="text-sm">
                <span className="font-mono">{file.name}</span>{" "}
                <span className="text-muted-foreground">· {(file.size / 1024).toFixed(1)} KB</span>
                {check && !check.notQuestions && (
                  <span className="text-muted-foreground"> · {check.format}</span>
                )}
              </p>
              <ol className="space-y-1.5 text-sm" aria-label="Checks">
                {STEPS.map((label, i) => (
                  <li key={label} className="flex items-center gap-2">
                    {i < step ? (
                      <Check className="size-4 text-success" aria-hidden />
                    ) : i === step && stage === "checking" ? (
                      <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
                    ) : (
                      <span className="size-4" aria-hidden />
                    )}
                    <span className={i <= step ? "" : "text-muted-foreground"}>{label}</span>
                  </li>
                ))}
              </ol>

              {check?.notQuestions && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm"
                >
                  <p className="font-medium">No questions found in this file.</p>
                  <p className="mt-1 text-muted-foreground">
                    {check.format === "markdown"
                      ? "Each question starts with a heading like ## [Beginner] my-id. This file has none, so it may be another document."
                      : check.format === "csv"
                        ? "The first row must name the columns, including level and question."
                        : "The file must be a JSON array of questions."}{" "}
                    Download a template above to start from.
                  </p>
                  <Button variant="outline" size="sm" className="mt-3" onClick={reset}>
                    Choose another file
                  </Button>
                </div>
              )}

              {check && !check.notQuestions && (
                <>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="status">
                    <Tile label="Found" value={check.found} />
                    <Tile label="Ready" value={check.ready.length} tone="good" />
                    <Tile
                      label="With issues"
                      value={check.issues.length}
                      tone={check.issues.length ? "bad" : undefined}
                    />
                    <Tile
                      label="Already in bank"
                      value={check.duplicates.length}
                      tone={check.duplicates.length ? "warn" : undefined}
                    />
                  </div>
                  {check.ready.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Ready: {check.byLevel.Beginner} Beginner · {check.byLevel.Expert} Expert ·{" "}
                      {check.byLevel.Master} Master
                      {check.updates
                        ? ` · ${check.updates} update existing questions (same id)`
                        : ""}
                    </p>
                  )}
                  {check.issues.length > 0 && (
                    <section aria-label="Questions with issues">
                      <h3 className="mb-2 flex items-center gap-2 text-sm font-medium">
                        <AlertTriangle className="size-4 text-destructive" aria-hidden /> Not
                        imported: fix these in the file and choose it again
                      </h3>
                      <ul className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-border p-3 text-sm">
                        {check.issues.slice(0, 50).map((i, n) => (
                          <li key={n}>
                            <span className="font-mono text-xs text-muted-foreground">
                              {i.row ? `#${i.row}` : "file"}
                            </span>{" "}
                            {i.message}
                            <span className="block text-xs text-muted-foreground">→ {i.fix}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {check.duplicates.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Left out, already in the bank:{" "}
                      {check.duplicates
                        .slice(0, 3)
                        .map((d) => `“${d.text.slice(0, 60)}”`)
                        .join(", ")}
                      {check.duplicates.length > 3
                        ? ` and ${check.duplicates.length - 3} more`
                        : ""}
                      .
                    </p>
                  )}
                  {check.similar.length > 0 && (
                    <p className="text-xs text-amber-600 dark:text-amber-400">
                      {check.similar.length} ready question
                      {check.similar.length === 1 ? " is" : "s are"} worded much like an existing
                      one. They'll be imported; review them in the list afterwards.
                    </p>
                  )}
                  {error && (
                    <p role="alert" className="text-sm text-destructive">
                      {error}
                    </p>
                  )}
                  {stage === "done" && result ? (
                    <div
                      role="status"
                      className="rounded-lg border border-success/40 bg-success/10 p-4 text-sm"
                    >
                      <p className="flex items-center gap-2 font-medium">
                        <CheckCircle2 className="size-4 text-success" aria-hidden />{" "}
                        {result.inserted} added, {result.updated} updated.
                      </p>
                      {result.errors.length > 0 && (
                        <ul className="mt-2 list-disc pl-5 text-destructive">
                          {result.errors.slice(0, 10).map((e) => (
                            <li key={e}>{e}</li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" onClick={() => setOpen(false)}>
                          Done
                        </Button>
                        <Button size="sm" variant="ghost" onClick={reset}>
                          Import another file
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={doImport}
                        disabled={!check.ready.length || stage === "importing"}
                      >
                        {stage === "importing" ? <Loader2 className="animate-spin" /> : <Upload />}
                        Import {check.ready.length} ready question
                        {check.ready.length === 1 ? "" : "s"}
                      </Button>
                      <Button variant="ghost" onClick={reset} disabled={stage === "importing"}>
                        Choose another file
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
      </DialogContent>
    </Dialog>
  );
}

function Tile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "good" | "bad" | "warn" | undefined;
}) {
  const color =
    tone === "good"
      ? "text-success"
      : tone === "bad"
        ? "text-destructive"
        : tone === "warn"
          ? "text-amber-600 dark:text-amber-400"
          : "";
  return (
    <div className="rounded-lg border border-border p-3">
      <p className={`font-mono text-xl ${color}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
