import { demoQuizzes } from "@/lib/demo-data";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { WidgetLoader } from "./WidgetLoader";

export function HostedQuiz({ tenant, quiz }: { tenant: string; quiz: string }) {
  const info = demoQuizzes.find(q => q.tenant === tenant && q.slug === quiz);
  return <PublicLayout><div className="mx-auto max-w-3xl px-4 py-12"><PageHeading eyebrow={info?.product ?? tenant} title={info?.title ?? quiz.replaceAll("-", " ")} description={info?.description ?? ""} /><WidgetLoader tenant={tenant} quiz={quiz} /></div></PublicLayout>;
}

export function EmbedFrame({ tenant, quiz }: { tenant: string; quiz: string }) {
  return <main className="min-h-screen px-4 py-6" aria-label="Embedded quiz"><WidgetLoader tenant={tenant} quiz={quiz} framed /></main>;
}