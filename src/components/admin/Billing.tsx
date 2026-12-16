import { CreditCard } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";

export function Billing() {
  return <><PageHeading eyebrow="Workspace / plan" title="Billing" />
    <div className="grid gap-8 border-y border-border py-8 md:grid-cols-2"><div><p className="font-mono text-xs text-accent-text">CURRENT PLAN</p><h2 className="mt-4 text-2xl font-semibold">No connected subscription</h2><p className="mt-3 text-sm text-muted-foreground">Plan prices and session caps have not been supplied.</p><Button disabled className="mt-6"><CreditCard />Upgrade plan</Button></div><div><h2 className="font-semibold">Session usage</h2><p className="mt-4 font-mono text-3xl">— <span className="text-sm text-muted-foreground">/ — sessions</span></p><div className="mt-5 h-2 w-full rounded-sm bg-muted" /><p className="mt-3 text-xs text-muted-foreground">Usage is unavailable until the billing service is connected.</p></div></div>
    <section className="mt-8"><h2 className="text-xl font-semibold">Invoices</h2><p className="mt-5 border-y border-border py-6 text-sm text-muted-foreground">No connected billing history.</p></section>
  </>;
}