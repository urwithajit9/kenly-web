import { createFileRoute } from "@tanstack/react-router";
import { VerifyPage } from "@/components/verify/VerifyPage";
import { api, unwrap, type VerifyResponse } from "@/lib/api";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/verify/$code")({
  // Loaded on the server so social crawlers get the badge's own title and image.
  loader: async ({ params }): Promise<VerifyResponse | null> =>
    unwrap(api.GET("/v1/verify/{code}", { params: { path: { code: params.code } } })).catch(
      () => null,
    ),
  head: ({ loaderData: v, params }) => {
    if (!v || v.state !== "valid")
      return pageMeta("Verify a badge", "Check a DevProof badge.", true);
    const title = `${v.display_name} passed the ${v.track} track of ${v.quiz_title}`;
    return pageMeta(
      title,
      `${v.score_pct}% on ${v.total_questions} questions · assessment authored by ${v.tenant_name} · scored on the DevProof server.`,
      v.visibility !== "public",
      v.image_url ?? undefined,
      `/verify/${params.code}`,
    );
  },
  component: Page,
});

function Page() {
  return <VerifyPage code={Route.useParams().code} data={Route.useLoaderData()} />;
}
