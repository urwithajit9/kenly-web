import { createFileRoute } from "@tanstack/react-router";
import { VerifyPage } from "@/components/verify/VerifyPage";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/verify/$code")({
  head: () => pageMeta("Verify certificate", "Check the status of a DevProof skill certificate.", true),
      // Live validity is unknown until the generated platform client is connected.

  component: Page,
});

function Page() { return <VerifyPage {...Route.useParams()} />; }
