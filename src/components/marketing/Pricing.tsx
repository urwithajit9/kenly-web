import { Check, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";

export function Pricing() {
  return <PublicLayout><div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
    <PageHeading eyebrow="Plans & usage" title="DevProof pricing" description="Product quizzes, consent-based leads and verifiable proof of skill." />
    <div className="grid gap-10 border-y border-border py-10 md:grid-cols-2">
      <div><p className="font-mono text-xs text-accent-text">PLANS</p><h2 className="mt-4 text-2xl font-semibold">Pricing to be announced</h2><p className="mt-4 max-w-md text-muted-foreground">Plan prices and session limits haven’t been published yet.</p>
        <Button asChild className="mt-6"><Link to="/directory" search={{ search: "", category: "" }}>Explore quizzes <ArrowRight /></Link></Button>
      </div>
      <ul className="space-y-5">{["Embeddable and hosted quizzes", "Public badge verification", "Consent-versioned lead records", "Question-level analytics", "Dark, light and automatic themes"].map(t => <li key={t} className="flex gap-3"><Check className="size-5 shrink-0 text-success" aria-hidden />{t}</li>)}</ul>
    </div>
    <div className="grid gap-8 py-10 sm:grid-cols-2"><div><h2 className="font-semibold">What counts as a session?</h2><p className="mt-2 text-sm text-muted-foreground">A quiz session begins when a visitor starts a quiz. Your plan’s usage and cap will appear in Billing.</p></div><div><h2 className="font-semibold">When is checkout available?</h2><p className="mt-2 text-sm text-muted-foreground">Checkout becomes available once plans and the payment provider are connected.</p></div></div>
  </div></PublicLayout>;
}