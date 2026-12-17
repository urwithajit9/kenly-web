import { createFileRoute } from "@tanstack/react-router";
import { HostedQuiz } from "@/components/quiz/HostedQuiz";
import { api, unwrap, type QuizMeta } from "@/lib/api";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/q/$tenant/$quiz")({
  loader: async ({ params }): Promise<QuizMeta | null> =>
    unwrap(api.GET("/v1/quizzes/{tenant}/{quiz}", { params: { path: params } })).catch(() => null),
  head: ({ loaderData: m, params }) =>
    m
      ? pageMeta(
          m.title,
          m.description ?? `A ${m.product_name} quiz by ${m.tenant_name}.`,
          !m.listed,
          undefined,
          `/q/${params.tenant}/${params.quiz}`,
        )
      : pageMeta("Quiz not found", "This quiz is not available.", true),
  component: Page,
});

function Page() {
  return <HostedQuiz {...Route.useParams()} meta={Route.useLoaderData()} />;
}
