import { createFileRoute } from "@tanstack/react-router";
import { EmbedGuide } from "@/components/marketing/EmbedGuide";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/docs")({
  head: () =>
    pageMeta("Embed guide", "Web component, React and iframe integrations for DevProof.", false),
  component: Page,
});

function Page() {
  return <EmbedGuide />;
}
