import { useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { pickQuiz, selectQuiz, useSelectedQuizId } from "@/lib/quiz-selection";
import { repo } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

/** Everything that shows or depends on "the current quiz". */
const QUIZ_KEYS = ["quizzes", "allowance", "quiz", "pools", "questions", "cta"];

/**
 * The quiz the admin is working on. Setup, Quiz editor, Questions and Sponsors follow
 * it. "New quiz" adds a draft on the workspace's product, up to the workspace's limit.
 */
export function QuizSwitcher() {
  const { workspace } = useAuth();
  const tenantId = workspace?.id ?? "";
  const chosen = useSelectedQuizId(tenantId);
  const navigate = useNavigate();
  const quizzes = useTenantQuery("quizzes", repo.listQuizzes);
  const allowance = useTenantQuery("allowance", repo.quizAllowance);
  const create = useAction(async () => {
    const q = await repo.createQuiz(tenantId);
    selectQuiz(tenantId, q.id);
    await navigate({ to: "/app/quiz" });
    return q;
  }, QUIZ_KEYS);

  const list = quizzes.data ?? [];
  if (!list.length) return null;
  const current = pickQuiz(list, chosen);
  const max = allowance.data?.max ?? null;
  const used = allowance.data?.used ?? list.length;
  const full = max !== null && used >= max;
  const canEdit = workspace?.role !== "viewer";

  return (
    <div className="mb-4">
      <label className="block">
        <span className="mb-2 block px-2 font-mono text-xs text-muted-foreground">QUIZ</span>
        <select
          aria-label="Quiz"
          className="tap w-full rounded-md border border-input bg-background px-3 text-sm"
          value={current?.id}
          onChange={(e) => selectQuiz(tenantId, e.target.value)}
        >
          {list.map((q) => (
            <option key={q.id} value={q.id}>
              {q.title}
              {q.status === "draft" ? " · draft" : ""}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-1 flex items-center justify-between gap-2 px-2">
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {max === null
            ? `${used} ${used === 1 ? "quiz" : "quizzes"}`
            : `${used} of ${max} quizzes`}
        </span>
        {canEdit && (
          <Button
            variant="ghost"
            size="sm"
            disabled={full || create.isPending}
            title={
              full
                ? `This workspace can have ${max} quizzes. Archive one to add another.`
                : undefined
            }
            onClick={() => create.mutate(undefined)}
          >
            <Plus />
            New quiz
          </Button>
        )}
      </div>
      {create.error && (
        <p role="alert" className="mt-1 px-2 text-xs text-destructive">
          {errorText(create.error)}
        </p>
      )}
    </div>
  );
}
