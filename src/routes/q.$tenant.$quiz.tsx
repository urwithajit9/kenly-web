import { createFileRoute } from "@tanstack/react-router";
import { HostedQuiz } from "@/components/quiz/HostedQuiz";
import { api, unwrap, type HostInfo, type QuizMeta } from "@/lib/api";
import { pageMeta } from "@/lib/page-meta";

/** ?host=evnx&return=https://evnx.dev/docs: a host's link to this quiz (plan 6). */
interface Search {
  host?: string | undefined;
  return?: string | undefined;
}

export const Route = createFileRoute("/q/$tenant/$quiz")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    host:
      typeof s["host"] === "string" && /^[a-z0-9][a-z0-9-]{1,62}$/.test(s["host"])
        ? s["host"]
        : undefined,
    return: typeof s["return"] === "string" && s["return"].length <= 500 ? s["return"] : undefined,
  }),
  loaderDeps: ({ search }) => ({ host: search.host, ret: search.return }),
  loader: async ({ params, deps }): Promise<{ meta: QuizMeta | null; host: HostInfo | null }> => {
    const quiz = `${params.tenant}/${params.quiz}`;
    const [meta, host] = await Promise.all([
      unwrap(api.GET("/v1/quizzes/{tenant}/{quiz}", { params: { path: params } })).catch(
        () => null,
      ),
      // The API decides whether the host and its return address are accepted; anything else is ignored.
      deps.host
        ? unwrap(
            api.GET("/v1/hosts/{host}", {
              params: {
                path: { host: deps.host },
                query: { quiz, ...(deps.ret ? { return: deps.ret } : {}) },
              },
            }),
          ).catch(() => null)
        : Promise.resolve(null),
    ]);
    return { meta, host };
  },
  head: ({ loaderData, params }) => {
    const m = loaderData?.meta;
    return m
      ? pageMeta(
          m.title,
          m.description ?? `A ${m.product_name} quiz by ${m.tenant_name}.`,
          // A host's link is a copy of the quiz page: keep it out of search results.
          !m.listed || !!loaderData?.host,
          undefined,
          `/q/${params.tenant}/${params.quiz}`,
        )
      : pageMeta("Quiz not found", "This quiz is not available.", true);
  },
  component: Page,
});

function Page() {
  const { meta, host } = Route.useLoaderData();
  const search = Route.useSearch();
  return (
    <HostedQuiz
      {...Route.useParams()}
      meta={meta}
      host={host}
      hostSlug={host ? search.host : undefined}
    />
  );
}
