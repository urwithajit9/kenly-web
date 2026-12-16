import { createFileRoute } from "@tanstack/react-router";
import { DirectoryList } from "@/components/directory/DirectoryList";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/directory/")({
  validateSearch: (search: Record<string, unknown>) => ({ search: typeof search['search'] === "string" ? search['search'] : "", category: typeof search['category'] === "string" ? search['category'] : "" }),
  head: () => pageMeta("Quiz directory", "Explore developer product quizzes by topic and track."),
  component: Page,
});
function Page() { return <DirectoryList {...Route.useSearch()} />; }