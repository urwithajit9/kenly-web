import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { ArrowLeft } from "lucide-react";
import type { HostInfo, QuizMeta } from "@/lib/api";
import { WidgetLoader } from "./WidgetLoader";

export function HostedQuiz({
  tenant,
  quiz,
  meta,
  host = null,
  hostSlug,
}: {
  tenant: string;
  quiz: string;
  meta: QuizMeta | null;
  /** Set when a host linked here with an accepted return address (plan 6). */
  host?: HostInfo | null;
  hostSlug?: string | undefined;
}) {
  return (
    <PublicLayout>
      {host?.return_url && (
        <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-2 text-sm">
            <a
              href={host.return_url}
              className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden /> Back to {host.domain}
            </a>
            <span className="text-muted-foreground">Quiz by Kenly, linked from {host.domain}</span>
          </div>
        </div>
      )}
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
            <WidgetLoader
              tenant={tenant}
              quiz={quiz}
              host={host ? hostSlug : undefined}
              returnUrl={host?.return_url ?? undefined}
            />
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
