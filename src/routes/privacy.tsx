import { createFileRoute, Outlet } from "@tanstack/react-router";

// Layout route for /privacy/*: each child renders its own PublicLayout.
export const Route = createFileRoute("/privacy")({
  component: () => <Outlet />,
});
