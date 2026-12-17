import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import type { QuizMeta } from "@/lib/api";
import { WidgetLoader } from "./WidgetLoader";

export function HostedQuiz({
  tenant,
  quiz,
  meta,
}: {
  tenant: string;
  quiz: string;
  meta: QuizMeta | null;
}) {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl px-4 py-12">
        {meta ? (
          <>
            <PageHeading
              eyebrow={
                meta.product_name === meta.tenant_name
                  ? meta.tenant_name
                  : `${meta.product_name} · by ${meta.tenant_name}`
              }
              title={meta.title}
              description={meta.description ?? undefined}
            />
            <WidgetLoader tenant={tenant} quiz={quiz} />
          </>
        ) : (
          <PageHeading
            title="Quiz not found"
            description="This quiz is not published or has been removed."
          />
        )}
      </div>
    </PublicLayout>
  );
}

export function EmbedFrame({ tenant, quiz }: { tenant: string; quiz: string }) {
  return (
    <main className="min-h-screen px-4 py-6" aria-label="Embedded quiz">
      <WidgetLoader tenant={tenant} quiz={quiz} framed />
    </main>
  );
}
