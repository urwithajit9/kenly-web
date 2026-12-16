import { createFileRoute } from "@tanstack/react-router";
import { DirectoryDetail } from "@/components/directory/DirectoryDetail";
import { api, unwrap, type QuizMeta } from "@/lib/api";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/directory/$tenant/$quiz")({
  loader: async ({ params }): Promise<QuizMeta | null> =>
    unwrap(api.GET("/v1/quizzes/{tenant}/{quiz}", { params: { path: params } })).catch(() => null),
  head: ({ loaderData: m, params }) => {
    if (!m) return pageMeta("Quiz not found", "This quiz is not available.", true);
    const head = pageMeta(
      `${m.title} · ${m.product_name}`,
      m.description ?? `A ${m.product_name} quiz by ${m.tenant_name}.`,
      !m.listed,
      undefined,
      `/directory/${params.tenant}/${params.quiz}`,
    );
    const ld = {
      "@context": "https://schema.org",
      "@type": "Quiz",
      name: m.title,
      description: m.description ?? undefined,
      about: m.product_name,
      provider: { "@type": "Organization", name: m.tenant_name },
      url: `https://devproof.dev/q/${params.tenant}/${params.quiz}`,
    };
    return {
      ...head,
      scripts: [
        { type: "application/ld+json", children: JSON.stringify(ld).replace(/</g, "\\u003c") },
      ],
    };
  },
  component: Page,
});

function Page() {
  return <DirectoryDetail {...Route.useParams()} meta={Route.useLoaderData()} />;
}
