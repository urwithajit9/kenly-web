import { createFileRoute } from "@tanstack/react-router";
import { BadgeManage } from "@/components/verify/BadgeManage";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/badge/manage")({
  head: () => pageMeta("Manage badge", "Change who can see your badge, or delete it.", true),
  component: Page,
});

function Page() {
  return <BadgeManage />;
}
