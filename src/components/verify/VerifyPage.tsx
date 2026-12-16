import { useState } from "react";
import { ShieldCheck, ShieldX, Lock, CircleHelp } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DemoNotice, PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { CopyCode } from "@/components/ui/CopyCode";
import { BadgePreview } from "@/components/brand/BadgePreview";
import { ScoreRing } from "@/components/brand/ScoreRing";

export function VerifyPage({ code }: { code: string }) {
  const state = code === "demo-valid" ? "valid" : code === "demo-revoked" ? "revoked" : code === "demo-private" ? "private" : "unknown";
  const [report, setReport] = useState(false);
  const Icon = state === "valid" ? ShieldCheck : state === "revoked" ? ShieldX : state === "private" ? Lock : CircleHelp;
  const title = { valid: "Verified achievement", revoked: "Certificate revoked", private: "Private certificate", unknown: "Certificate not found" }[state];
  return <PublicLayout><div className="mx-auto max-w-5xl px-4 py-12">
    <DemoNotice>Verification preview. Only demo-valid, demo-revoked and demo-private are sample codes; other codes aren’t checked against live records.</DemoNotice>
    <PageHeading eyebrow="Certificate verification" title={title} />
    <div className="mb-8 flex items-center gap-3 border-y border-border py-4"><Icon className={`size-6 ${state === "valid" ? "text-success" : "text-muted-foreground"}`} aria-hidden /><p>{state === "valid" ? "Valid sample certificate" : state === "revoked" ? "This sample certificate is no longer valid." : state === "private" ? "The holder has chosen not to share their details." : "Live verification is not connected. This code cannot be confirmed."}</p></div>
    {(state === "valid" || state === "revoked") && <div className="grid gap-10 md:grid-cols-2"><div><div className="flex flex-wrap items-center gap-6"><ScoreRing score={88} /><div><h2 className="text-2xl font-semibold">Jamie Park</h2><p className="mt-2 text-muted-foreground">Acme · Environment mastery</p></div></div><dl className="mt-8 grid grid-cols-2 gap-6">{[["Track", "Intermediate"], ["Questions", "8"], ["Issued", "29 October 2026"], ["Tenant", "acme"], ["Certificate code", code]].map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="mt-1 break-all font-mono text-sm">{v}</dd></div>)}</dl></div><div>{state === "valid" && <BadgePreview />}</div></div>}
    {state === "valid" && <section className="mt-10"><h2 className="mb-4 font-semibold">README badge</h2><CopyCode label="Sample README markdown" code={`[![DevProof badge](https://api.devproof.dev/v1/verify/${code}/badge.png)](https://devproof.dev/verify/${code})`} /><Button className="mt-4" disabled>Share to LinkedIn (demo)</Button></section>}
    <Button variant="ghost" className="mt-6" onClick={() => setReport(true)}>Report a certificate</Button>{report && <p role="status" className="mt-2 text-sm text-muted-foreground">Reporting is unavailable until the platform API is connected. No report was sent.</p>}
  </div></PublicLayout>;
}