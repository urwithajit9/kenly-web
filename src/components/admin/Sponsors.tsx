import { useMemo, useState, type ReactNode } from "react";
import { Pause, Play, Plus, Save, Trash2 } from "lucide-react";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { repo, type SponsorOffer } from "@/lib/repo";
import {
  BANDS,
  checkOffer,
  ctr,
  leadsCsv,
  PLACEMENT_INFO,
  TRACKS,
  type OfferDraft,
} from "@/lib/sponsors";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

const EMPTY: OfferDraft = {
  sponsor_id: "",
  title: "",
  body: "",
  url: "https://",
  cta_label: "Learn more",
  topics: "",
  tracks: [],
  bands: [],
  placements: ["result"],
  collect_leads: false,
};

function toDraft(o: SponsorOffer): OfferDraft {
  return { ...o, body: o.body ?? "", topics: o.topics.join(", ") };
}

/** A workspace's own sponsors and offers. Marketplace offers are added and reviewed by Kenly. */
export function Sponsors() {
  const { workspace } = useAuth();
  const tenantId = workspace!.id;
  const canEdit = workspace!.role !== "viewer";
  const sponsors = useTenantQuery("sponsors", repo.listSponsors);
  const offers = useTenantQuery("offers", repo.listOffers);
  const stats = useTenantQuery("offer-stats", (t) => repo.offerStats(t, 30));
  const quiz = useTenantQuery("quiz", repo.getQuiz);
  const refresh = ["sponsors", "offers", "offer-stats"];

  const [sponsor, setSponsor] = useState({ name: "", website_url: "https://" });
  const addSponsor = useAction(() => repo.saveSponsor(tenantId, sponsor), refresh);
  const delSponsor = useAction((id: string) => repo.deleteSponsor(id), refresh);
  const [draft, setDraft] = useState<OfferDraft>(EMPTY);
  const [editing, setEditing] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);
  const checked = checkOffer(draft);
  const saveOffer = useAction(async () => {
    if (!checked.input) throw new Error("Fix the highlighted fields");
    await repo.saveOffer(checked.input, editing);
    setDraft({ ...EMPTY, sponsor_id: draft.sponsor_id });
    setEditing(undefined);
    setTouched(false);
  }, refresh);
  const toggle = useAction(
    (o: SponsorOffer) => repo.setOfferStatus(o.id, o.status === "active" ? "paused" : "active"),
    refresh,
  );
  const delOffer = useAction((id: string) => repo.deleteOffer(id), refresh);
  const canSeeLeads = workspace!.role !== "viewer";
  const optIns = useTenantQuery("sponsor-leads", repo.listSponsorLeads, canSeeLeads);
  const delOptIn = useAction((id: string) => repo.deleteSponsorLead(id), ["sponsor-leads"]);
  const offerTitle = (id: string) => offers.data?.find((o) => o.id === id)?.title ?? "–";
  function downloadOptIns() {
    const csv = leadsCsv((optIns.data ?? []).map((l) => ({ ...l, offer: offerTitle(l.offer_id) })));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "sponsor-opt-ins.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const totals = useMemo(() => {
    const m = new Map<string, { impressions: number; clicks: number }>();
    for (const s of stats.data ?? []) {
      const t = m.get(s.offer_id) ?? { impressions: 0, clicks: 0 };
      t.impressions += s.impressions;
      t.clicks += s.clicks;
      m.set(s.offer_id, t);
    }
    return m;
  }, [stats.data]);

  const sponsorName = (id: string) => sponsors.data?.find((s) => s.id === id)?.name ?? "–";
  const err = (k: keyof OfferDraft) => (touched ? checked.errors[k] : undefined);
  const set = (p: Partial<OfferDraft>) => setDraft((d) => ({ ...d, ...p }));
  const flip = <T,>(list: T[], v: T, on: boolean) =>
    on ? [...new Set([...list, v])] : list.filter((x) => x !== v);
  const sponsorsOn = quiz.data?.modules.sponsors;

  return (
    <>
      <PageHeading
        eyebrow="Kenly Skills"
        title="Sponsored offers"
        description="Offers are matched to the topics a person missed and always labelled Sponsored. They never change a score or a badge, and sponsors see only counts."
      />
      {quiz.data && !sponsorsOn && (
        <p className="mb-6 max-w-3xl rounded-md border border-border p-3 text-sm text-muted-foreground">
          Sponsored recommendations are off for your quiz. Turn them on in the quiz editor to show
          these offers.
        </p>
      )}

      <section className="mb-10 max-w-3xl">
        <h2 className="mb-3 text-xl font-semibold">Sponsors</h2>
        <ul className="divide-y divide-border">
          {(sponsors.data ?? []).map((s) => (
            <li key={s.id} className="flex min-h-11 items-center gap-3 py-2 text-sm">
              <b className="min-w-0 flex-1 truncate">{s.name}</b>
              <a
                className="truncate text-muted-foreground underline"
                href={s.website_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.website_url}
              </a>
              {canEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete sponsor ${s.name} and its offers`}
                  onClick={() =>
                    confirm(`Delete ${s.name} and all of its offers?`) && delSponsor.mutate(s.id)
                  }
                >
                  <Trash2 />
                </Button>
              )}
            </li>
          ))}
          {!sponsors.data?.length && (
            <li className="py-2 text-sm text-muted-foreground">No sponsors yet.</li>
          )}
        </ul>
        {canEdit && (
          <form
            className="mt-3 flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              addSponsor.mutate(undefined, {
                onSuccess: () => setSponsor({ name: "", website_url: "https://" }),
              });
            }}
          >
            <label className="text-sm">
              Sponsor name
              <Input
                className="mt-2"
                required
                maxLength={80}
                value={sponsor.name}
                onChange={(e) => setSponsor({ ...sponsor, name: e.target.value })}
              />
            </label>
            <label className="text-sm">
              Website
              <Input
                className="mt-2"
                required
                type="url"
                pattern="https://.*"
                value={sponsor.website_url}
                onChange={(e) => setSponsor({ ...sponsor, website_url: e.target.value })}
              />
            </label>
            <Button type="submit" variant="outline" disabled={addSponsor.isPending}>
              <Plus />
              Add sponsor
            </Button>
            {addSponsor.error && (
              <p role="alert" className="w-full text-sm text-destructive">
                {errorText(addSponsor.error)}
              </p>
            )}
          </form>
        )}
      </section>

      <section className="mb-10">
        <h2 className="mb-3 text-xl font-semibold">Offers</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">
              Offers with impressions, clicks and click rate for the last 30 days
            </caption>
            <thead className="text-muted-foreground">
              <tr className="border-b border-border">
                <th scope="col" className="py-2 font-normal">
                  Offer
                </th>
                <th scope="col" className="py-2 font-normal">
                  Shown on
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  Impressions
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  Clicks
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  Rate
                </th>
                <th scope="col" className="py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {(offers.data ?? []).map((o) => {
                const t = totals.get(o.id) ?? { impressions: 0, clicks: 0 };
                return (
                  <tr key={o.id} className="border-b border-border align-top">
                    <td className="py-3">
                      <b>{o.title}</b>
                      <span className="block text-xs text-muted-foreground">
                        {sponsorName(o.sponsor_id)} · {o.status}
                        {o.topics.length ? ` · ${o.topics.join(", ")}` : " · any topic"}
                      </span>
                    </td>
                    <td className="py-3 text-xs">
                      {o.placements.map((p) => PLACEMENT_INFO[p].label).join(", ")}
                    </td>
                    <td className="py-3 text-right font-mono">{t.impressions}</td>
                    <td className="py-3 text-right font-mono">{t.clicks}</td>
                    <td className="py-3 text-right font-mono">{ctr(t.impressions, t.clicks)}</td>
                    <td className="py-3 text-right">
                      {canEdit && (
                        <span className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => (setEditing(o.id), setDraft(toDraft(o)))}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`${o.status === "active" ? "Pause" : "Resume"} ${o.title}`}
                            onClick={() => toggle.mutate(o)}
                            disabled={o.status !== "active" && o.status !== "paused"}
                          >
                            {o.status === "active" ? <Pause /> : <Play />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${o.title}`}
                            onClick={() => confirm(`Delete "${o.title}"?`) && delOffer.mutate(o.id)}
                          >
                            <Trash2 />
                          </Button>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!offers.data?.length && (
                <tr>
                  <td colSpan={6} className="py-3 text-muted-foreground">
                    No offers yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {canSeeLeads && (
        <section className="mb-10 max-w-3xl">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Opt-ins for your offers</h2>
            {(optIns.data?.length ?? 0) > 0 && (
              <Button variant="outline" size="sm" onClick={downloadOptIns}>
                Download CSV
              </Button>
            )}
          </div>
          <p className="mb-3 text-sm text-muted-foreground">
            People who ticked the sponsor box for one of your offers. Each row keeps the exact
            wording they agreed to.
          </p>
          <ul className="divide-y divide-border border-y border-border">
            {(optIns.data ?? []).map((l) => (
              <li key={l.id} className="flex min-h-11 flex-wrap items-center gap-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate font-mono">{l.email}</span>
                <span className="text-xs text-muted-foreground">{offerTitle(l.offer_id)}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {l.created_at.slice(0, 10)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete opt-in from ${l.email}`}
                  onClick={() =>
                    confirm(`Delete the opt-in from ${l.email}?`) && delOptIn.mutate(l.id)
                  }
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
            {!optIns.data?.length && (
              <li className="py-2 text-sm text-muted-foreground">No opt-ins yet.</li>
            )}
          </ul>
        </section>
      )}

      {canEdit && (sponsors.data?.length ?? 0) > 0 && (
        <form
          className="max-w-3xl space-y-4 border-t border-border pt-6"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (checked.input) saveOffer.mutate(undefined);
          }}
        >
          <h2 className="text-xl font-semibold">{editing ? "Edit offer" : "New offer"}</h2>
          <Field label="Sponsor" error={err("sponsor_id")}>
            {(id, d) => (
              <select
                id={id}
                aria-describedby={d}
                className="tap mt-2 block w-full rounded-md border border-input bg-background px-3"
                value={draft.sponsor_id}
                onChange={(e) => set({ sponsor_id: e.target.value })}
              >
                <option value="">Choose…</option>
                {sponsors.data!.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Title (3–80)" error={err("title")}>
            {(id, d) => (
              <Input
                id={id}
                aria-describedby={d}
                className="mt-2"
                value={draft.title}
                onChange={(e) => set({ title: e.target.value })}
              />
            )}
          </Field>
          <Field label="Short description (optional, up to 200)" error={err("body")}>
            {(id, d) => (
              <Textarea
                id={id}
                aria-describedby={d}
                className="mt-2"
                value={draft.body}
                onChange={(e) => set({ body: e.target.value })}
              />
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Link (https)" error={err("url")}>
              {(id, d) => (
                <Input
                  id={id}
                  aria-describedby={d}
                  className="mt-2"
                  type="url"
                  value={draft.url}
                  onChange={(e) => set({ url: e.target.value })}
                />
              )}
            </Field>
            <Field label="Button label" error={err("cta_label")}>
              {(id, d) => (
                <Input
                  id={id}
                  aria-describedby={d}
                  className="mt-2"
                  value={draft.cta_label}
                  onChange={(e) => set({ cta_label: e.target.value })}
                />
              )}
            </Field>
          </div>
          <Field label="Topics (comma separated; empty matches any quiz)" error={err("topics")}>
            {(id, d) => (
              <Input
                id={id}
                aria-describedby={d}
                className="mt-2 font-mono"
                placeholder="env, secrets"
                value={draft.topics}
                onChange={(e) => set({ topics: e.target.value })}
              />
            )}
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm">Where it can appear</legend>
            {(Object.keys(PLACEMENT_INFO) as (keyof typeof PLACEMENT_INFO)[]).map((p) => (
              <label key={p} className="flex min-h-11 items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-1 size-5 accent-primary"
                  checked={draft.placements.includes(p)}
                  onChange={(e) => set({ placements: flip(draft.placements, p, e.target.checked) })}
                />
                <span>
                  {PLACEMENT_INFO[p].label}
                  <span className="block text-xs text-muted-foreground">
                    {PLACEMENT_INFO[p].help}
                  </span>
                </span>
              </label>
            ))}
            {err("placements") && <p className="text-xs text-destructive">{err("placements")}</p>}
          </fieldset>
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-primary"
              checked={draft.collect_leads}
              onChange={(e) => set({ collect_leads: e.target.checked })}
            />
            <span>
              Offer an opt-in on the result screen
              <span className="block text-xs text-muted-foreground">
                People can tick a separate, unticked box naming this sponsor to share their email.
                It never uses the quiz&apos;s own opt-in.
              </span>
            </span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <fieldset>
              <legend className="mb-2 text-sm">Tracks (none = all)</legend>
              {TRACKS.map((t) => (
                <label key={t} className="flex min-h-11 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-5 accent-primary"
                    checked={draft.tracks.includes(t)}
                    onChange={(e) => set({ tracks: flip(draft.tracks, t, e.target.checked) })}
                  />
                  {t}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm">Score bands (none = all)</legend>
              {BANDS.map((b) => (
                <label key={b} className="flex min-h-11 items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-5 accent-primary"
                    checked={draft.bands.includes(b)}
                    onChange={(e) => set({ bands: flip(draft.bands, b, e.target.checked) })}
                  />
                  <span className="font-mono">{b}%</span>
                </label>
              ))}
            </fieldset>
          </div>
          {saveOffer.error && (
            <p role="alert" className="text-sm text-destructive">
              {errorText(saveOffer.error)}
            </p>
          )}
          <div className="flex gap-3">
            <Button type="submit" disabled={saveOffer.isPending}>
              <Save />
              {editing ? "Save offer" : "Add offer"}
            </Button>
            {editing && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => (setEditing(undefined), setDraft(EMPTY), setTouched(false))}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      )}
    </>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: (id: string, describedBy?: string) => ReactNode;
}) {
  const id = `f-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div className="text-sm">
      <label htmlFor={id}>{label}</label>
      {children(id, error ? `${id}-err` : undefined)}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
