import { useState } from "react";
import { Download, Search } from "lucide-react";
import { demoLeads } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeading } from "@/components/layout/PageHeading";

export function Leads() {
  const [search, setSearch] = useState("");
  const [track, setTrack] = useState("");
  const leads = demoLeads.filter(l => `${l.name} ${l.email}`.toLowerCase().includes(search.toLowerCase()) && (!track || l.track === track));
  function download() {
    const quote = (v: unknown) => `"${String(v).replaceAll('"', '""')}"`;
    const rows = [["Name", "Email", "Quiz", "Score", "Origin", "Consent version", "Consent date"], ...leads.map(l => [l.name, l.email, l.quiz, l.score, l.origin, l.consentVersion, l.consentDate])];
    const url = URL.createObjectURL(new Blob([rows.map(r => r.map(quote).join(",")).join("\n")], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "devproof-demo-leads.csv"; a.click(); URL.revokeObjectURL(url);
  }
  return <><PageHeading eyebrow="Workspace / consented contacts" title="Leads" actions={<Button variant="outline" onClick={download}><Download />Export demo CSV</Button>} />
    <p className="mb-6 text-sm text-muted-foreground">Sample leads only. Live lead access requires an authenticated owner or admin.</p>
    <div className="mb-6 flex flex-wrap gap-3"><div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-3 size-5 text-muted-foreground" aria-hidden /><Input aria-label="Search leads" placeholder="Search name or email…" value={search} onChange={e => setSearch(e.target.value)} className="pl-10" /></div><select aria-label="Filter leads by track" className="tap rounded-md border border-input bg-background px-3 text-sm" value={track} onChange={e => setTrack(e.target.value)}><option value="">All tracks</option><option>Foundations</option><option>Intermediate</option><option>Advanced</option></select></div>
    <div className="overflow-x-auto" tabIndex={0} aria-label="Lead records"><table className="w-full min-w-[780px] text-left text-sm"><thead className="border-y border-border bg-muted text-xs text-muted-foreground"><tr>{["Developer", "Quiz", "Score", "Origin", "Consent"].map(h => <th key={h} className="px-4 py-4 font-medium">{h}</th>)}</tr></thead><tbody className="divide-y divide-border">{leads.map(l => <tr key={l.email}><td className="px-4 py-5"><p className="font-medium">{l.name}</p><p className="mt-1 text-xs text-muted-foreground">{l.email}</p></td><td className="px-4 py-5">{l.quiz}</td><td className="px-4 py-5 font-mono">{l.score}%</td><td className="px-4 py-5 text-xs text-muted-foreground">{l.origin}</td><td className="px-4 py-5"><p>{l.consentVersion}</p><p className="mt-1 text-xs text-muted-foreground">{l.consentDate}</p></td></tr>)}</tbody></table></div>
    {!leads.length && <p role="status" className="py-10 text-center text-muted-foreground">No matching leads.</p>}<p className="mt-5 font-mono text-xs text-muted-foreground">{leads.length} SAMPLE LEADS</p>
  </>;
}