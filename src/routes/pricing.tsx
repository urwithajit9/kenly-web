import { createFileRoute } from "@tanstack/react-router";
import { Pricing } from "@/components/marketing/Pricing";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/pricing")({
  head: () => pageMeta("DevProof pricing", "Plans and usage for developer quizzes.", false),
  component: Page,
});

function Page() { return <Pricing />; }
