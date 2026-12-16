import { createFileRoute } from "@tanstack/react-router";
import { DirectoryDetail } from "@/components/directory/DirectoryDetail";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/directory/$tenant/$quiz")({
  head: () => pageMeta("Quiz details", "Explore a developer product quiz and its sample badge.", false),
  component: Page,
});

function Page() { return <DirectoryDetail {...Route.useParams()} />; }
