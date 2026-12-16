import { createFileRoute } from "@tanstack/react-router";
import { DirectoryList } from "@/components/directory/DirectoryList";
import { api, unwrap } from "@/lib/api";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/directory/")({
  validateSearch: (search: Record<string, unknown>) => ({
    search: typeof search["search"] === "string" ? search["search"] : "",
  }),
  loaderDeps: ({ search }) => ({ q: search.search }),
  loader: async ({ deps }) =>
    unwrap(api.GET("/v1/directory", { params: { query: deps.q ? { q: deps.q } : {} } }))
      .then((r) => ({ items: r.items, error: null as string | null }))
      .catch((e: Error) => ({ items: [], error: e.message })),
  head: () =>
    pageMeta(
      "Quiz directory",
      "Developer quizzes from the teams that build the tools.",
      false,
      undefined,
      "/directory",
    ),
  component: Page,
});

function Page() {
  const { items, error } = Route.useLoaderData();
  return <DirectoryList search={Route.useSearch().search} items={items} error={error} />;
}
