import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { repo, type CtaRule } from "@/lib/repo";
import { errorText, useAction } from "@/lib/use-repo";

const num = (v: string, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(Number(v) || min)));

export function CtaRules({
  tenantId,
  quizId,
  rules,
}: {
  tenantId: string;
  quizId: string;
  rules: CtaRule[];
}) {
  const save = useAction(
    (r: Omit<CtaRule, "id"> & { id?: string }) => repo.saveCtaRule(tenantId, quizId, r),
    ["cta"],
  );
  const del = useAction((id: string) => repo.deleteCtaRule(id), ["cta"]);
  const used = new Set(rules.map((r) => r.min_score));
  const nextScore = [0, 40, 50, 60, 70, 80, 90].find((s) => !used.has(s));
  return (
    <section className="mt-12 max-w-3xl" aria-labelledby="cta-h">
      <h2 id="cta-h" className="text-xl font-semibold">
        Result-screen actions by score
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The result screen shows the rule with the highest minimum score at or below the visitor's
        score. A rule at 0 is required.
      </p>
      <ul className="mt-5 space-y-4">
        {rules.map((r) => (
          <CtaRow
            key={r.id}
            rule={r}
            onSave={(x) => save.mutate(x)}
            onDelete={r.min_score === 0 ? undefined : () => del.mutate(r.id)}
          />
        ))}
      </ul>
      {nextScore !== undefined && (
        <Button
          variant="outline"
          className="mt-4"
          onClick={() =>
            save.mutate({
              min_score: nextScore,
              headline: "New headline",
              body: null,
              cta_type: "link",
              cta_label: "Learn more",
              cta_value: "https://",
            })
          }
        >
          <Plus />
          Add score band
        </Button>
      )}
      {(save.error || del.error) && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {errorText(save.error ?? del.error)}
        </p>
      )}
    </section>
  );
}

function CtaRow({
  rule,
  onSave,
  onDelete,
}: {
  rule: CtaRule;
  onSave: (r: CtaRule) => void;
  onDelete?: (() => void) | undefined;
}) {
  const [r, setR] = useState(rule);
  useEffect(() => setR(rule), [rule]);
  return (
    <li className="rounded-lg border border-border p-4">
      <form
        className="grid gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(r);
        }}
      >
        <label className="text-sm">
          Minimum score (%)
          <Input
            type="number"
            min={0}
            max={100}
            disabled={rule.min_score === 0}
            value={r.min_score}
            onChange={(e) => setR({ ...r, min_score: num(e.target.value, 0, 100) })}
            className="mt-2"
          />
        </label>
        <label className="text-sm">
          Type
          <select
            className="tap mt-2 w-full rounded-md border border-input bg-background px-3"
            value={r.cta_type}
            onChange={(e) => setR({ ...r, cta_type: e.target.value as CtaRule["cta_type"] })}
          >
            <option value="link">Link</option>
            <option value="command">Command to copy</option>
            <option value="signup">Signup link</option>
          </select>
        </label>
        <label className="text-sm sm:col-span-2">
          Headline
          <Input
            required
            value={r.headline}
            onChange={(e) => setR({ ...r, headline: e.target.value })}
            className="mt-2"
          />
        </label>
        <label className="text-sm">
          Button label
          <Input
            required
            value={r.cta_label}
            onChange={(e) => setR({ ...r, cta_label: e.target.value })}
            className="mt-2"
          />
        </label>
        <label className="text-sm">
          {r.cta_type === "command" ? "Command" : "URL"}
          <Input
            required
            value={r.cta_value}
            onChange={(e) => setR({ ...r, cta_value: e.target.value })}
            className="mt-2 font-mono"
          />
        </label>
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" size="sm">
            <Save />
            Save
          </Button>
          {onDelete && (
            <Button type="button" size="sm" variant="ghost" onClick={onDelete}>
              <Trash2 />
              Remove
            </Button>
          )}
        </div>
      </form>
    </li>
  );
}
