import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { Level, Question } from "@/lib/repo";
import { parseTopics } from "@/lib/shared/upload";

const LEVELS: Level[] = ["Beginner", "Expert", "Master"];

export function QuestionRow({
  q,
  index,
  open,
  onToggle,
  onSave,
  onRetire,
}: {
  q: Question;
  index: number;
  open: boolean;
  onToggle: () => void;
  onSave: (p: Partial<Question>) => void;
  onRetire: () => void;
}) {
  const [d, setD] = useState(q);
  const [topicText, setTopicText] = useState((q.topics ?? []).join(", "));
  const topics = parseTopics(topicText);
  const set = (p: Partial<Question>) => setD((x) => ({ ...x, ...p }));
  return (
    <li className={`py-4 ${q.status === "retired" ? "opacity-60" : ""}`}>
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-muted-foreground">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="font-mono text-xs text-muted-foreground">{q.level}</span>
        <Button
          variant="ghost"
          className="min-w-0 flex-1 justify-between text-left"
          aria-expanded={open}
          onClick={onToggle}
        >
          <span className="truncate">{q.question_text}</span>
          <span className="ml-auto hidden shrink-0 gap-1 sm:flex">
            {(q.topics ?? []).map((t) => (
              <span
                key={t}
                className="rounded border border-border px-1.5 font-mono text-[11px] text-muted-foreground"
              >
                {t}
              </span>
            ))}
          </span>
          <ChevronDown />
        </Button>
        {q.status === "active" && (
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Retire question ${index + 1}`}
            title="Retire question (kept for history)"
            onClick={onRetire}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      {open && (
        <form
          className="mt-4 space-y-4 pl-4 sm:pl-10"
          onSubmit={(e) => {
            e.preventDefault();
            if (typeof topics === "string") return;
            onSave({
              topics,
              question_text: d.question_text,
              options: d.options,
              correct_index: d.correct_index,
              explanation: d.explanation || null,
              product_hook: d.product_hook || null,
              level: d.level,
            });
          }}
        >
          <label className="block text-sm">
            Question
            <Textarea
              className="mt-2"
              value={d.question_text}
              onChange={(e) => set({ question_text: e.target.value })}
            />
          </label>
          <fieldset>
            <legend className="mb-2 text-sm">Answers · select the correct option</legend>
            {d.options.map((o, k) => (
              <div key={k} className="mb-2 flex items-center gap-3">
                <label className="flex min-h-11 min-w-11 items-center justify-center">
                  <input
                    type="radio"
                    name={`correct-${q.id}`}
                    aria-label={`Option ${k + 1} is correct`}
                    checked={d.correct_index === k}
                    onChange={() => set({ correct_index: k })}
                    className="size-5 accent-primary"
                  />
                </label>
                <Input
                  aria-label={`Answer ${k + 1}`}
                  value={o}
                  onChange={(e) =>
                    set({ options: d.options.map((v, j) => (j === k ? e.target.value : v)) })
                  }
                />
                {d.options.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove answer ${k + 1}`}
                    onClick={() =>
                      set({
                        options: d.options.filter((_, j) => j !== k),
                        correct_index:
                          d.correct_index >= k && d.correct_index > 0
                            ? d.correct_index - 1
                            : d.correct_index,
                      })
                    }
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            ))}
            {d.options.length < 6 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => set({ options: [...d.options, ""] })}
              >
                <Plus />
                Add answer
              </Button>
            )}
          </fieldset>
          <label className="block text-sm">
            Explanation (shown after answering)
            <Textarea
              className="mt-2"
              value={d.explanation ?? ""}
              onChange={(e) => set({ explanation: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            Product hook (shown only when this question is missed)
            <Input
              className="mt-2"
              value={d.product_hook ?? ""}
              onChange={(e) => set({ product_hook: e.target.value })}
            />
          </label>
          <label className="block text-sm">
            Topics (comma separated, up to 5; used to match sponsored offers)
            <Input
              className="mt-2 font-mono"
              value={topicText}
              placeholder="env, secrets"
              aria-invalid={typeof topics === "string"}
              aria-describedby={typeof topics === "string" ? `topics-err-${q.id}` : undefined}
              onChange={(e) => setTopicText(e.target.value)}
            />
            {typeof topics === "string" && (
              <span id={`topics-err-${q.id}`} className="mt-1 block text-xs text-destructive">
                {topics}
              </span>
            )}
          </label>
          <label className="flex flex-wrap items-center gap-3 text-sm">
            Track
            <select
              className="tap rounded-md border border-input bg-background px-3"
              value={d.level}
              onChange={(e) => set({ level: e.target.value as Level })}
            >
              {LEVELS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <Button type="submit" size="sm">
            Save question
          </Button>
        </form>
      )}
    </li>
  );
}
