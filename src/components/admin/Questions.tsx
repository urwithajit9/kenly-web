import { useState } from "react";
import { Plus, X } from "lucide-react";
import { GenerateFromDocs } from "./GenerateFromDocs";
import { ImportDialog } from "./ImportDialog";
import type { Product } from "@/lib/repo";
import { NearDuplicates } from "./NearDuplicates";
import { QuestionRow } from "./QuestionRow";
import { findNearDuplicates, type NearDuplicate } from "@/lib/similarity";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { repo, type Question } from "@/lib/repo";
import { detectFormat, parseUpload } from "@/lib/shared/upload";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

export function Questions({ compact = false }: { compact?: boolean }) {
  const tenantId = useAuth().workspace!.id;
  const quiz = useTenantQuery("quiz", repo.getQuiz);
  const quizId = quiz.data?.id;
  const questions = useTenantQuery("questions", () => repo.listQuestions(quizId!), !!quizId);
  const pools = useTenantQuery("pools", () => repo.poolCounts(quizId!), !!quizId);
  const product = useTenantQuery("product", repo.getProduct);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [report, setReport] = useState<{ notice: string; errors: string[] }>({
    notice: "",
    errors: [],
  });
  const [showRetired, setShowRetired] = useState(false);
  const [similar, setSimilar] = useState<NearDuplicate[]>([]);
  const refresh = ["questions", "pools"];
  const upsert = useAction(
    (qs: Parameters<typeof repo.upsertQuestions>[2]) => repo.upsertQuestions(tenantId, quizId!, qs),
    refresh,
  );
  const update = useAction(
    ({ id, patch }: { id: string; patch: Partial<Question> }) => repo.updateQuestion(id, patch),
    refresh,
  );
  const retire = useAction((id: string) => repo.retireQuestion(id), refresh);

  if (!quizId)
    return <p className="text-muted-foreground">Save your product and quiz in Setup first.</p>;

  function clearReport() {
    setReport({ notice: "", errors: [] });
  }
  /** From the import dialog: the questions are already checked there. */
  async function importChecked(qs: Parameters<typeof repo.upsertQuestions>[2]) {
    clearReport();
    const replacing = new Set(qs.map((q) => q.external_id).filter(Boolean));
    const pool = (questions.data ?? [])
      .filter((q) => q.status === "active" && !(q.external_id && replacing.has(q.external_id)))
      .map((q) => q.question_text);
    const r = await upsert.mutateAsync(qs);
    setSimilar(
      findNearDuplicates(
        qs.map((q) => q.question_text),
        pool,
      ),
    );
    return r;
  }
  /** From Generate from docs: Markdown the person reviewed in the panel. */
  async function importText(text: string, name: string) {
    clearReport();
    const parsed = parseUpload(text, detectFormat(name, text));
    const errors = parsed.errors.map((e) => (e.row ? `Row ${e.row}: ${e.message}` : e.message));
    if (!parsed.questions.length)
      return setReport({
        notice: "",
        errors: errors.length ? errors : ["No questions found in that file."],
      });
    // Compare with the active pool, leaving out questions this upload replaces by id.
    const replacing = new Set(parsed.questions.map((q) => q.external_id).filter(Boolean));
    const pool = (questions.data ?? [])
      .filter((q) => q.status === "active" && !(q.external_id && replacing.has(q.external_id)))
      .map((q) => q.question_text);
    setSimilar(
      findNearDuplicates(
        parsed.questions.map((q) => q.question_text),
        pool,
      ),
    );
    try {
      const r = await upsert.mutateAsync(parsed.questions);
      setReport({
        notice: `${r.inserted} added, ${r.updated} updated.`,
        errors: [...errors, ...r.errors],
      });
    } catch (e) {
      setReport({ notice: "", errors: [...errors, errorText(e)] });
    }
  }
  async function addBlank() {
    const r = await upsert.mutateAsync([
      {
        external_id: null,
        level: "Beginner",
        question_text: `New question ${Date.now().toString(36)}`,
        options: ["Option A", "Option B"],
        correct_index: 0,
        explanation: null,
        product_hook: null,
        topics: [],
      },
    ]);
    if (r.errors.length) setReport({ notice: "", errors: r.errors });
  }

  const list = (questions.data ?? []).filter((q) => showRetired || q.status === "active");
  return (
    <>
      {!compact && (
        <PageHeading
          eyebrow="Question bank"
          title="Questions"
          description="Each track needs at least three times the questions it serves, so two attempts differ."
        />
      )}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {(pools.data ?? []).map((p) => (
          <div className="border-b border-border py-4" key={p.level}>
            <p className="text-sm text-muted-foreground">
              {p.level} · {p.required / 3} per attempt
            </p>
            <p className={`mt-2 font-mono text-xl ${p.active >= p.required ? "text-success" : ""}`}>
              {p.active}
              <span className="text-sm text-muted-foreground"> / {p.required} required</span>
            </p>
          </div>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" onClick={() => void addBlank()} disabled={upsert.isPending}>
          <Plus />
          Add question
        </Button>
        <ImportDialog
          quizTitle={quiz.data?.title ?? "this quiz"}
          pool={questions.data ?? []}
          onOpen={clearReport}
          onImport={importChecked}
        />
        <GenerateFromDocs
          key={quizId}
          quiz={{ id: quizId, title: quiz.data?.title ?? "", slug: quiz.data?.slug ?? "" }}
          defaultUrl={product.data?.target_url ?? ""}
          productHosts={productHosts(product.data)}
          onImport={(md) => importText(md, "generated.md")}
          onOpen={clearReport}
        />
      </div>
      <div>
        <NearDuplicates items={similar} onDismiss={() => setSimilar([])} />
        {report.errors.length > 0 && (
          <div
            role="alert"
            className="relative mb-4 border-l-2 border-destructive bg-muted p-4 pr-10 text-sm"
          >
            <button
              type="button"
              aria-label="Dismiss"
              className="absolute right-2 top-2 rounded p-1 text-muted-foreground hover:text-foreground"
              onClick={clearReport}
            >
              <X className="size-4" />
            </button>
            <ul className="max-h-60 space-y-1 overflow-auto">
              {report.errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          </div>
        )}
        <p role="status" className="mb-3 text-sm text-muted-foreground">
          {report.notice}
        </p>
        <ul className="divide-y divide-border border-y border-border">
          {list.map((q, i) => (
            <QuestionRow
              key={q.id}
              q={q}
              index={i}
              open={expanded === q.id}
              onToggle={() => setExpanded(expanded === q.id ? null : q.id)}
              onSave={(patch) => update.mutate({ id: q.id, patch })}
              onRetire={() => retire.mutate(q.id)}
            />
          ))}
        </ul>
        {update.error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {errorText(update.error)}
          </p>
        )}
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={showRetired}
          onChange={(e) => setShowRetired(e.target.checked)}
        />
        Show retired questions
      </label>
      <Button
        variant="ghost"
        size="sm"
        className="mt-2"
        onClick={() => {
          const active = (questions.data ?? []).filter((q) => q.status === "active");
          const found = findNearDuplicates(
            active.map((q) => q.question_text),
            [],
          );
          setSimilar(found);
          setReport({
            notice: found.length ? "" : "No near-duplicates in the active pool.",
            errors: [],
          });
        }}
      >
        Check the pool for near-duplicates
      </Button>
    </>
  );
}

/** The product's own sites: its domain, its address and the sites allowed to embed it. */
function productHosts(p: Product | null | undefined): string[] {
  if (!p) return [];
  const out = new Set<string>();
  if (p.domain) out.add(p.domain);
  for (const u of [p.target_url, ...(p.allowed_origins ?? [])]) {
    try {
      if (u) out.add(new URL(u).hostname);
    } catch {
      /* not a URL */
    }
  }
  return [...out];
}
