import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    "/docs",
    "/directory",
    "/directory/acme/env-mastery",
    "/q/acme/env-mastery",
    "/embed/acme/env-mastery",
    "/verify/kn_abcdefghijklmnopqrstuvwxyz", // evnx:allow high-entropy-string reason=test-badge-code
    "/badge/manage",
    "/privacy/confirm",
    "/app",
    "/app/quiz",
    "/app/questions",
    "/app/leads",
    "/app/analytics",
    "/app/settings",
    "/app/usage",
  ])("matches the requested page %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    expect(matches.at(-1)?.routeId).toBeTruthy();
  });
});
