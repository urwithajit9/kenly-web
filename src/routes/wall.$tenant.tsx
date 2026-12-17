import { createFileRoute } from "@tanstack/react-router";
import { BadgeWall } from "@/components/verify/BadgeWall";
import { api, unwrap, type BadgeWallResponse } from "@/lib/api";
import { pageMeta } from "@/lib/page-meta";

type Search = { quiz?: string; cursor?: string };

export const Route = createFileRoute("/wall/$tenant")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    ...(typeof s["quiz"] === "string" ? { quiz: s["quiz"] } : {}),
    ...(typeof s["cursor"] === "string" ? { cursor: s["cursor"] } : {}),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ params, deps }): Promise<BadgeWallResponse | null> =>
    unwrap(
      api.GET("/v1/wall/{tenant}", {
        params: { path: { tenant: params.tenant }, query: deps },
      }),
    ).catch(() => null),
  head: ({ loaderData: w, params }) =>
    pageMeta(
      w ? `Badges earned on ${w.tenant_name} quizzes` : "Badge wall",
      w
        ? `People who passed ${w.tenant_name} quizzes and chose to share their badge.`
        : "Kenly badge wall.",
      !w || w.badges.length === 0,
      undefined,
      `/wall/${params.tenant}`,
    ),
  component: Page,
});

function Page() {
  const { tenant } = Route.useParams();
  return <BadgeWall tenant={tenant} search={Route.useSearch()} data={Route.useLoaderData()} />;
}
