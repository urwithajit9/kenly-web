import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { pageMeta } from "@/lib/page-meta";
const Analytics = lazy(() =>
  import("@/components/admin/Analytics").then((m) => ({ default: m.Analytics })),
);
export const Route = createFileRoute("/app/analytics")({
  head: () =>
    pageMeta("Quiz analytics", "Quiz funnels, question performance and attribution.", true),
  component: () => (
    <Suspense fallback={<p role="status">Loading analytics…</p>}>
      <Analytics />
    </Suspense>
  ),
});
