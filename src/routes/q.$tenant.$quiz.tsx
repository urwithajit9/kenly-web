import { createFileRoute } from "@tanstack/react-router";
import { HostedQuiz } from "@/components/quiz/HostedQuiz";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/q/$tenant/$quiz")({
  head: () => pageMeta("Hosted quiz", "Take a DevProof product quiz.", false),
  component: Page,
});

function Page() { return <HostedQuiz {...Route.useParams()} />; }
