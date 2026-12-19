import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Pause, Pencil, Play, Save, Trash2, X } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { CopyCode } from "@/components/ui/CopyCode";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { env } from "@/lib/env";
import {
  checkPlacement,
  CTA_TYPES,
  EMPTY_PLACEMENT,
  embedSnippet,
  hostedLink,
  type PlacementDraft,
} from "@/lib/hosting";
import { repo, type HostPlacement } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

function toDraft(p: HostPlacement): PlacementDraft {
  return { ...p, body: p.body ?? "" };
}

/** Run Kenly quizzes on your own site, with your own card after the result (plan 6). */
export function Hosting() {
  const { workspace } = useAuth();
  const tenantId = workspace!.id;
  const slug = workspace!.slug;
  const canEdit = workspace!.role !== "viewer";
  const hostable = useTenantQuery("hostable", repo.listHostable);
  const placements = useTenantQuery("placements", repo.listPlacements);
  const stats = useTenantQuery("host-stats", (t) => repo.hostStats(t, 30));
  const product = useTenantQuery("product", repo.getProduct);
  const refresh = ["placements", "host-stats"];

  const [draft, setDraft] = useState<PlacementDraft>(EMPTY_PLACEMENT);
  const [editing, setEditing] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const checked = checkPlacement(draft);
  const reset = () => (setDraft(EMPTY_PLACEMENT), setEditing(undefined), setTouched(false));
  const save = useAction(async () => {
    if (!checked.input) throw new Error("Fix the highlighted fields");
    await repo.savePlacement(tenantId, checked.input, editing);
    reset();
  }, refresh);
  const toggle = useAction(
    (p: HostPlacement) =>
      repo.setPlacementStatus(p.id, p.status === "active" ? "paused" : "active"),
    refresh,
  );
  const remove = useAction((id: string) => repo.deletePlacement(id), refresh);

  const quizzes = hostable.data ?? [];
  const title = (id: string) =>
    quizzes.find((q) => q.quiz_id === id)?.title ?? "A quiz no longer available";
  const ref = (id: string) => quizzes.find((q) => q.quiz_id === id)?.ref;
  const origins = product.data?.allowed_origins ?? [];
  const placed = new Set((placements.data ?? []).map((p) => p.quiz_id));
  const err = (k: keyof PlacementDraft) => (touched ? checked.errors[k] : undefined);
  const set = (p: Partial<PlacementDraft>) => setDraft((d) => ({ ...d, ...p }));

  return (
    <>
      <PageHeading
        eyebrow="Hosting"
        title="Run quizzes on your site"
        description="Pick a quiz from the directory, add your own card after the result, and suggest the next badges. Questions and scoring stay on Kenly; badges say they were taken on your site."
      />

      <section className="mb-10 max-w-3xl">
        <h2 className="mb-2 text-xl font-semibold">Your sites</h2>
        {origins.length ? (
          <p className="text-sm text-muted-foreground">
            Quizzes can run on{" "}
            {origins.map((o, i) => (
              <span key={o}>
                {i > 0 && ", "}
                <code>{o}</code>
              </span>
            ))}
            . Change these in{" "}
            <Link to="/app/settings" className="text-accent-text underline">
              Settings
            </Link>
            .
          </p>
        ) : (
          <p className="rounded-md border border-border p-3 text-sm">
            Add your website in{" "}
            <Link to="/app/settings" className="text-accent-text underline">
              Settings
            </Link>{" "}
            first. Hosted quizzes only run on, and return to, your own domains.
          </p>
        )}
      </section>

      <section className="mb-10 max-w-3xl">
        <h2 className="mb-3 text-xl font-semibold">Hosted quizzes</h2>
        {!placements.data?.length && (
          <p className="text-sm text-muted-foreground">Nothing hosted yet. Add a quiz below.</p>
        )}
        <ul className="space-y-6">
          {(placements.data ?? []).map((p) => {
            const r = ref(p.quiz_id);
            return (
              <li key={p.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <b>{title(p.quiz_id)}</b>
                    {p.status === "paused" && (
                      <span className="ml-2 rounded bg-muted px-2 py-0.5 text-xs">Paused</span>
                    )}
                    <p className="mt-1 text-sm text-muted-foreground">
                      Card: <span className="text-foreground">{p.headline}</span> · {p.cta_label}
                      {p.next_quiz_ids.length > 0 &&
                        ` · Next: ${p.next_quiz_ids.map(title).join(", ")}`}
                    </p>
                  </div>
                  {canEdit && (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${title(p.quiz_id)}`}
                        onClick={() => (setDraft(toDraft(p)), setEditing(p.id), setTouched(false))}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={p.status === "active" ? "Pause" : "Resume"}
                        onClick={() => toggle.mutate(p)}
                      >
                        {p.status === "active" ? <Pause /> : <Play />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Stop hosting ${title(p.quiz_id)}`}
                        onClick={() =>
                          confirm(
                            `Stop hosting ${title(p.quiz_id)}? Links to it will lose your card.`,
                          ) && remove.mutate(p.id)
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                </div>
                {r && (
                  <div className="mt-4 space-y-3">
                    <CopyCode
                      label="Link from your site"
                      code={hostedLink(env.webUrl, r, slug, origins[0])}
                    />
                    <CopyCode
                      label="Or embed on your pages"
                      code={embedSnippet(env.widgetUrl, r, slug)}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {(toggle.error || remove.error) && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {errorText(toggle.error ?? remove.error)}
          </p>
        )}
      </section>

      {canEdit && (
        <section className="mb-10 max-w-3xl">
          <h2 className="mb-3 text-xl font-semibold">
            {editing ? "Edit hosted quiz" : "Host a quiz"}
          </h2>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setTouched(true);
              if (checked.input) save.mutate(undefined);
            }}
          >
            <Field label="Quiz" error={err("quiz_id")}>
              <select
                className="tap mt-2 w-full rounded-md border border-input bg-background px-3"
                value={draft.quiz_id}
                disabled={!!editing}
                onChange={(e) =>
                  set({
                    quiz_id: e.target.value,
                    next_quiz_ids: draft.next_quiz_ids.filter((x) => x !== e.target.value),
                  })
                }
              >
                <option value="">Choose a quiz…</option>
                {quizzes
                  .filter((q) => q.quiz_id === draft.quiz_id || !placed.has(q.quiz_id))
                  .map((q) => (
                    <option key={q.quiz_id} value={q.quiz_id}>
                      {q.title} ({q.ref})
                    </option>
                  ))}
              </select>
            </Field>
            <Field
              label="Card headline"
              hint='Shown as "Recommended by your site".'
              error={err("headline")}
            >
              <Input
                className="mt-2"
                maxLength={80}
                value={draft.headline}
                onChange={(e) => set({ headline: e.target.value })}
                placeholder="Try evnx"
              />
            </Field>
            <Field label="Card text (optional)" error={err("body")}>
              <Textarea
                className="mt-2"
                maxLength={200}
                rows={2}
                value={draft.body}
                onChange={(e) => set({ body: e.target.value })}
              />
            </Field>
            <fieldset>
              <legend className="text-sm">Button</legend>
              <div className="mt-2 flex flex-wrap gap-4">
                {CTA_TYPES.map((t) => (
                  <label key={t.value} className="flex items-center gap-2 text-sm" title={t.hint}>
                    <input
                      type="radio"
                      name="cta_type"
                      checked={draft.cta_type === t.value}
                      onChange={() =>
                        set({
                          cta_type: t.value,
                          cta_value:
                            t.value === "command"
                              ? draft.cta_value === "https://"
                                ? ""
                                : draft.cta_value
                              : draft.cta_value || "https://",
                        })
                      }
                    />
                    {t.label}
                  </label>
                ))}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {CTA_TYPES.find((t) => t.value === draft.cta_type)?.hint}
              </p>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Button label" error={err("cta_label")}>
                <Input
                  className="mt-2"
                  maxLength={40}
                  value={draft.cta_label}
                  onChange={(e) => set({ cta_label: e.target.value })}
                  placeholder={draft.cta_type === "command" ? "Copy command" : "Read the docs"}
                />
              </Field>
              <Field
                label={draft.cta_type === "command" ? "Command" : "Address"}
                error={err("cta_value")}
              >
                <Input
                  className={`mt-2 ${draft.cta_type === "command" ? "font-mono" : ""}`}
                  maxLength={500}
                  value={draft.cta_value}
                  onChange={(e) => set({ cta_value: e.target.value })}
                  placeholder={
                    draft.cta_type === "command"
                      ? "curl -fsSL https://example.com/install.sh | bash"
                      : "https://"
                  }
                />
              </Field>
            </div>
            <fieldset>
              <legend className="text-sm">Next badges (up to three)</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {quizzes
                  .filter((q) => q.quiz_id !== draft.quiz_id)
                  .map((q) => {
                    const on = draft.next_quiz_ids.includes(q.quiz_id);
                    return (
                      <label key={q.quiz_id} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={on}
                          disabled={!on && draft.next_quiz_ids.length >= 3}
                          onChange={(e) =>
                            set({
                              next_quiz_ids: e.target.checked
                                ? [...draft.next_quiz_ids, q.quiz_id]
                                : draft.next_quiz_ids.filter((x) => x !== q.quiz_id),
                            })
                          }
                        />
                        {q.title}
                      </label>
                    );
                  })}
              </div>
              {err("next_quiz_ids") && (
                <p className="mt-1 text-sm text-destructive">{err("next_quiz_ids")}</p>
              )}
            </fieldset>
            {save.error && (
              <p role="alert" className="text-sm text-destructive">
                {errorText(save.error)}
              </p>
            )}
            <div className="flex gap-2">
              <Button type="submit" disabled={save.isPending}>
                <Save /> {editing ? "Save changes" : "Host this quiz"}
              </Button>
              {editing && (
                <Button type="button" variant="ghost" onClick={reset}>
                  <X /> Cancel
                </Button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="mb-10 max-w-3xl">
        <h2 className="mb-3 text-xl font-semibold">Last 30 days</h2>
        {stats.data?.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-normal">Quiz</th>
                  <th className="py-2 pr-4 text-right font-normal">Started</th>
                  <th className="py-2 pr-4 text-right font-normal">Finished</th>
                  <th className="py-2 pr-4 text-right font-normal">Passed</th>
                  <th className="py-2 text-right font-normal">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.data.map((s) => (
                  <tr key={s.quiz_id}>
                    <td className="py-2 pr-4">{s.title}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{s.started}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{s.completed}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{s.passed}</td>
                    <td className="py-2 text-right tabular-nums">{s.badges}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No attempts from your site yet.</p>
        )}
      </section>
    </>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      {label}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
      {error && <span className="mt-1 block text-sm text-destructive">{error}</span>}
    </label>
  );
}
