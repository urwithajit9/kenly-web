import { createFileRoute } from "@tanstack/react-router";
import { QuizEditor } from "@/components/admin/QuizEditor";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/quiz")({
  head: () => pageMeta("Quiz editor", "Edit your developer quiz and score-band actions.", true),
  component: Page,
});

function Page() {
  return <QuizEditor />;
}
