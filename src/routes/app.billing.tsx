import { createFileRoute } from "@tanstack/react-router";
import { Billing } from "@/components/admin/Billing";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/billing")({
  head: () => pageMeta("Workspace billing", "Review subscription and session usage.", true),
  component: Page,
});

function Page() { return <Billing />; }
