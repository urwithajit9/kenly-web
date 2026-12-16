import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, ListChecks, ShieldCheck } from "lucide-react";
import { demoQuizzes } from "@/lib/demo-data";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DemoNotice, PageHeading } from "@/components/layout/PageHeading";
import { BadgePreview } from "@/components/brand/BadgePreview";
import { Button } from "@/components/ui/button";

export function DirectoryDetail({ tenant, quiz }: { tenant: string; quiz: string }) {
  const q = demoQuizzes.find(q => q.tenant === tenant && q.slug === quiz);
  return <PublicLayout><div className="mx-auto max-w-5xl px-4 py-12">
    <Button asChild variant="ghost" className="mb-6"><Link to="/directory" search={{ search: "", category: "" }}>← Directory</Link></Button>
    {!q ? <PageHeading title="Quiz not found" description="This quiz isn’t in the preview directory." /> : <>
      <DemoNotice>Sample listing and badge preview. Quiz availability depends on the platform widget.</DemoNotice>
      <div className="grid gap-10 md:grid-cols-[1.3fr_1fr]"><div><PageHeading eyebrow={`${q.product} / ${q.category}`} title={q.title} description={q.description} />
        <dl className="mb-8 grid grid-cols-3 gap-3 border-y border-border py-5">{[[Clock, "Duration", `${q.minutes} min`], [ListChecks, "Questions", q.questions], [ShieldCheck, "Track", q.track]].map(([Icon, label, value]) => { const I = Icon as typeof Clock; return <div key={String(label)}><I className="mb-3 size-5 text-accent-text" aria-hidden /><dt className="text-xs text-muted-foreground">{String(label)}</dt><dd className="mt-1 text-sm font-semibold">{String(value)}</dd></div>; })}</dl>
        <Button asChild><Link to="/q/$tenant/$quiz" params={{ tenant, quiz }}>Start quiz <ArrowRight /></Link></Button>
      </div><div><BadgePreview product={q.product} track={q.track} /><p className="mt-3 font-mono text-xs text-muted-foreground">SAMPLE CERTIFICATE</p></div></div>
      <section className="mt-12 border-t border-border pt-8"><h2 className="text-xl font-semibold">About this challenge</h2><p className="mt-3 max-w-2xl text-muted-foreground">{q.description} Your result and any badge eligibility are determined by the quiz platform.</p></section>
    </>}
  </div></PublicLayout>;
}