import { createFileRoute } from "@tanstack/react-router";
import { SetupWizard } from "@/components/admin/SetupWizard";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/")({
  head: () =>
    pageMeta("Product setup", "Prepare your DevProof product and launch checklist.", true),
  component: Page,
});

function Page() {
  return <SetupWizard />;
}
