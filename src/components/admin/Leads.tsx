import { useState } from "react";
import { Download, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeading } from "@/components/layout/PageHeading";
import { useAuth } from "@/lib/auth";
import { repo, type Lead } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

export function toCsv(leads: Lead[]): string {
  const quote = (v: unknown) => `"${String(v ?? "").replaceAll('"', '""')}"`;
  const rows = [
    ["Name", "Email", "Track", "Score", "Consent version", "Consent date", "Created"],
    ...leads.map((l) => [
      l.name,
      l.email,
      l.track,
      l.score_pct,
      l.consent_text_version,
      l.consent_at,
      l.created_at,
    ]),
  ];
  return rows.map((r) => r.map(quote).join(",")).join("\n");
}

export function Leads() {
  const { workspace } = useAuth();
  const canSee = workspace!.role !== "viewer";
  const leads = useTenantQuery("leads", repo.listLeads, canSee);
  const del = useAction((id: string) => repo.deleteLead(id), ["leads"]);
  const [search, setSearch] = useState("");
  const [track, setTrack] = useState("");
  if (!canSee)
    return (
      <>
        <PageHeading title="Leads" />
        <p className="text-muted-foreground">
          Leads hold personal data, so only owners and admins can see them.
        </p>
      </>
    );
  const list = (leads.data ?? []).filter(
    (l) =>
      `${l.name ?? ""} ${l.email}`.toLowerCase().includes(search.toLowerCase()) &&
      (!track || l.track === track),
  );
  function download() {
    const url = URL.createObjectURL(new Blob([toCsv(list)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `devproof-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <PageHeading
        eyebrow={`${workspace!.name} / consented contacts`}
        title="Leads"
        actions={
          <Button variant="outline" onClick={download} disabled={!list.length}>
            <Download />
            Export CSV
          </Button>
        }
      />
      <p className="mb-6 text-sm text-muted-foreground">
        Every lead ticked an unticked consent box naming your workspace. Deleting removes the lead
        from exports at once and permanently within 7 days.
      </p>
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-3 size-5 text-muted-foreground" aria-hidden />
          <Input
            aria-label="Search leads"
            placeholder="Search name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          aria-label="Filter leads by track"
          className="tap rounded-md border border-input bg-background px-3 text-sm"
          value={track}
          onChange={(e) => setTrack(e.target.value)}
        >
          <option value="">All tracks</option>
          <option>Beginner</option>
          <option>Expert</option>
          <option>Master</option>
        </select>
      </div>
      {leads.isLoading ? (
        <p role="status" className="text-muted-foreground">
          Loading leads…
        </p>
      ) : (
        <div className="overflow-x-auto" tabIndex={0} aria-label="Lead records">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-y border-border bg-muted text-xs text-muted-foreground">
              <tr>
                {["Developer", "Track", "Score", "Consent", ""].map((h) => (
                  <th key={h} className="px-4 py-4 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {list.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-5">
                    <p className="font-medium">{l.name ?? "—"}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{l.email}</p>
                  </td>
                  <td className="px-4 py-5">{l.track ?? "—"}</td>
                  <td className="px-4 py-5 font-mono">
                    {l.score_pct == null ? "—" : `${l.score_pct}%`}
                  </td>
                  <td className="px-4 py-5">
                    <p>{l.consent_text_version}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(l.consent_at).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-4 py-5">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete lead ${l.email}`}
                      onClick={() => confirm(`Delete ${l.email}?`) && del.mutate(l.id)}
                    >
                      <Trash2 />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {del.error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {errorText(del.error)}
        </p>
      )}
      {!leads.isLoading && !list.length && (
        <p role="status" className="py-10 text-center text-muted-foreground">
          No leads yet.
        </p>
      )}
      <p className="mt-5 font-mono text-xs text-muted-foreground">{list.length} LEADS</p>
    </>
  );
}
