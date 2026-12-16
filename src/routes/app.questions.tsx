import { createFileRoute } from "@tanstack/react-router";
import { Questions } from "@/components/admin/Questions";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/questions")({
  head: () => pageMeta("Question bank", "Manage and validate quiz questions.", true),
  component: Page,
});

function Page() {
  return <Questions />;
}
