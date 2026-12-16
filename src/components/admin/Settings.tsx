import { useState } from "react";
import { Save, KeyRound, Send } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function Settings() {
  const [tab, setTab] = useState("Product");
  const [notice, setNotice] = useState("");
  return <><PageHeading eyebrow="Workspace / configuration" title="Settings" />
    <div role="group" aria-label="Settings section" className="mb-8 flex flex-wrap gap-2 border-b border-border pb-4">{["Product", "Members", "API keys", "Webhooks", "Consent"].map(t => <Button key={t} variant={tab === t ? "secondary" : "ghost"} aria-pressed={tab === t} onClick={() => { setTab(t); setNotice(""); }}>{t}</Button>)}</div>
    <div className="max-w-3xl">
      {tab === "Product" && <form className="space-y-5" onSubmit={e => { e.preventDefault(); setNotice("Product settings saved in this preview only."); }}><h2 className="text-xl font-semibold">Product profile</h2><label className="block text-sm">Product name<Input className="mt-2" defaultValue="Acme" required /></label><label className="block text-sm">Allowed origins<Textarea className="mt-2" defaultValue="https://example.com" /></label><div className="border-y border-border py-5"><p className="text-sm">Domain ownership</p><p className="mt-2 text-sm text-muted-foreground">Not verified · platform verification required before listing</p></div><Button type="submit"><Save />Save preview settings</Button></form>}
      {tab === "Members" && <section><h2 className="mb-5 text-xl font-semibold">Workspace members</h2><div className="flex flex-wrap justify-between gap-4 border-y border-border py-5"><div><p>Demo owner</p><p className="mt-1 text-sm text-muted-foreground">owner@example.com</p></div><span className="font-mono text-sm">Owner</span></div><Button disabled className="mt-5">Invite member</Button><p className="mt-3 text-sm text-muted-foreground">Live roles and invitations require the external admin connection.</p></section>}
      {tab === "API keys" && <section><KeyRound className="mb-4 size-6 text-accent-text" aria-hidden /><h2 className="text-xl font-semibold">API keys</h2><p className="mt-3 text-sm text-muted-foreground">New keys are shown once. No live keys are available in this preview.</p><Button disabled className="mt-6">Create API key</Button></section>}
      {tab === "Webhooks" && <section><h2 className="mb-5 text-xl font-semibold">Webhook endpoint</h2><label className="block text-sm">HTTPS URL<Input type="url" className="mt-2" placeholder="https://example.com/hooks/devproof" /></label><Button disabled variant="outline" className="mt-5"><Send />Send test event</Button><p className="mt-3 text-sm text-muted-foreground">No event is sent until the webhook service is connected.</p></section>}
      {tab === "Consent" && <form className="space-y-5" onSubmit={e => { e.preventDefault(); setNotice("Consent draft saved for this preview only. No live consent version was created."); }}><h2 className="text-xl font-semibold">Consent text</h2><label className="block text-sm">Opt-in text<Textarea required className="mt-2" defaultValue="I agree to receive product updates from Acme." /></label><p className="text-sm text-muted-foreground">The widget’s opt-in checkbox starts unticked. Each lead records the accepted version and date.</p><Button><Save />Save preview consent</Button></form>}
      <p role="status" className="mt-4 text-sm text-muted-foreground">{notice}</p>
    </div>
  </>;
}