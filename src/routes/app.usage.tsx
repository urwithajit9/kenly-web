import { createFileRoute } from "@tanstack/react-router";
import { Usage } from "@/components/admin/Usage";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/app/usage")({
  head: () => pageMeta("Usage", "Quiz attempts this month against the abuse limit.", true),
  component: Usage,
});
