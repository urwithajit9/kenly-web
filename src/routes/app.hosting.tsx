import { createFileRoute } from "@tanstack/react-router";
import { Hosting } from "@/components/admin/Hosting";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/hosting")({
  head: () => pageMeta("Hosting", "Run Kenly quizzes on your own site, with your own card.", true),
  component: Page,
});

function Page() {
  return <Hosting />;
}
