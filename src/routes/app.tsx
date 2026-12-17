import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminLayout } from "@/components/layout/AdminLayout";
export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
  component: () => (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  ),
});
