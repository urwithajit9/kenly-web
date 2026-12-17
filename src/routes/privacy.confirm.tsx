import { createFileRoute } from "@tanstack/react-router";
import { ConfirmRequest } from "@/components/privacy/ConfirmRequest";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/privacy/confirm")({
  head: () => pageMeta("Privacy confirmation", "Confirm your DevProof privacy request.", true),
  component: Page,
});

function Page() {
  return <ConfirmRequest />;
}
