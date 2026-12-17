import { createFileRoute } from "@tanstack/react-router";
import { Sponsors } from "@/components/admin/Sponsors";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/sponsors")({
  head: () => pageMeta("Sponsored offers", "Your own sponsored offers and their counts.", true),
  component: Page,
});

function Page() {
  return <Sponsors />;
}
