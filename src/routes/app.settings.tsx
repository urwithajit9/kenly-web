import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "@/components/admin/Settings";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/settings")({
  head: () => pageMeta("Workspace settings", "Manage members, integrations and consent.", true),
  component: Page,
});

function Page() {
  return <Settings />;
}
