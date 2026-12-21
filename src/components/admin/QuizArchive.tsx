import { Archive, ArchiveRestore } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { repo, type Quiz } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

const KEYS = ["quiz", "quizzes", "allowance", "archived", "pools", "questions", "cta"];

/**
 * Archive the current quiz (it stops being playable and leaves the directory, and stops counting
 * toward the workspace's quiz limit), and restore archived ones as drafts.
 */
export function QuizArchive({ quiz }: { quiz: Quiz }) {
  const { workspace } = useAuth();
  const canEdit = workspace?.role !== "viewer";
  const archived = useTenantQuery("archived", repo.listArchivedQuizzes);
  const archive = useAction(() => repo.archiveQuiz(quiz.id), KEYS);
  const restore = useAction((id: string) => repo.restoreQuiz(id), KEYS);
  if (!canEdit) return null;
  const list = archived.data ?? [];

  return (
    <section
      className="mt-12 max-w-3xl space-y-4 border-t border-border pt-8"
      aria-labelledby="archive-h"
    >
      <h2 id="archive-h" className="text-lg font-semibold">
        Archive
      </h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">
          An archived quiz can't be taken, leaves the directory, and doesn't count toward your
          workspace's quiz limit. Its questions and numbers are kept; restore it any time.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" disabled={archive.isPending}>
              <Archive /> Archive “{quiz.title}”
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Archive “{quiz.title}”?</AlertDialogTitle>
              <AlertDialogDescription>
                People can no longer take it, and its embeds and hosted page stop working. Its
                questions and numbers are kept, and you can restore it as a draft later.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep it</AlertDialogCancel>
              <AlertDialogAction onClick={() => archive.mutate(undefined)}>
                Archive
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      {archive.error && (
        <p role="alert" className="text-sm text-destructive">
          {errorText(archive.error)}
        </p>
      )}
      {list.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-medium">Archived quizzes</h3>
          <ul className="divide-y divide-border rounded-lg border border-border">
            {list.map((q) => (
              <li
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm"
              >
                <span>
                  {q.title}{" "}
                  <span className="font-mono text-xs text-muted-foreground">{q.slug}</span>
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={restore.isPending}
                  onClick={() => restore.mutate(q.id)}
                >
                  <ArchiveRestore /> Restore as draft
                </Button>
              </li>
            ))}
          </ul>
          {restore.error && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {errorText(restore.error)}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
