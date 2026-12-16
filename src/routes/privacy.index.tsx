import { createFileRoute } from "@tanstack/react-router";
import { Preferences } from "@/components/privacy/Preferences";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/privacy/")({
  head: () =>
    pageMeta(
      "Privacy preferences",
      "Manage lead consent, data requests and local data for DevProof.",
    ),
  component: Page,
});

function Page() {
  return <Preferences />;
}
