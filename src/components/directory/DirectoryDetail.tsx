import { Link } from "@tanstack/react-router";
import { ArrowRight, ListChecks, ShieldCheck, Target } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { BadgePreview } from "@/components/brand/BadgePreview";
import { Button } from "@/components/ui/button";
import type { QuizMeta } from "@/lib/api";

export function DirectoryDetail({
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
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/directory" search={{ search: "" }}>
            ← Directory
          </Link>
        </Button>
        {!meta ? (
          <PageHeading
            title="Quiz not found"
            description="This quiz is not published or has been removed."
          />
        ) : (
          <>
            <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]">
              <div>
                <PageHeading
                  eyebrow={`${meta.product_name} / by ${meta.tenant_name}`}
                  title={meta.title}
                  description={meta.description ?? undefined}
                />
                <dl className="mb-8 grid grid-cols-3 gap-3 border-y border-border py-5">
                  <div>
                    <ListChecks className="mb-3 size-5 text-accent-text" aria-hidden />
                    <dt className="text-xs text-muted-foreground">Tracks</dt>
                    <dd className="mt-1 text-sm font-semibold">
                      {meta.tracks.map((t) => t.questions).join(" / ")} questions
                    </dd>
                  </div>
                  <div>
                    <Target className="mb-3 size-5 text-accent-text" aria-hidden />
                    <dt className="text-xs text-muted-foreground">Pass mark</dt>
                    <dd className="mt-1 text-sm font-semibold">{meta.pass_mark}%</dd>
                  </div>
                  <div>
                    <ShieldCheck className="mb-3 size-5 text-accent-text" aria-hidden />
                    <dt className="text-xs text-muted-foreground">Scoring</dt>
                    <dd className="mt-1 text-sm font-semibold">On the server</dd>
                  </div>
                </dl>
                <Button asChild>
                  <Link to="/q/$tenant/$quiz" params={{ tenant, quiz }}>
                    Start quiz <ArrowRight />
                  </Link>
                </Button>
              </div>
              <div>
                <BadgePreview product={meta.product_name} track="Expert" />
                <p className="mt-3 font-mono text-xs text-muted-foreground">EXAMPLE BADGE</p>
              </div>
            </div>
            <section className="mt-12 border-t border-border pt-8">
              <h2 className="text-xl font-semibold">What the badge says</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Passing a track earns a badge that states the track, score, number of questions and
                date, and that {meta.tenant_name} wrote the assessment. It is not a certification.
              </p>
            </section>
          </>
        )}
      </div>
    </PublicLayout>
  );
}
