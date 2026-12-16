import { createFileRoute } from "@tanstack/react-router";
import { EmbedFrame } from "@/components/quiz/HostedQuiz";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/embed/$tenant/$quiz")({
  head: () => pageMeta("Embedded quiz", "DevProof iframe quiz player.", true),
  component: Page,
});

function Page() {
  return <EmbedFrame {...Route.useParams()} />;
}
