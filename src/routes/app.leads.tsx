import { createFileRoute } from "@tanstack/react-router";
import { Leads } from "@/components/admin/Leads";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/leads")({
  head: () => pageMeta("Lead records", "Review consented quiz contacts.", true),
  component: Page,
});

function Page() {
  return <Leads />;
}
