import { useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeading } from "@/components/layout/PageHeading";
import { needsReview } from "@/lib/draft-rules";
import { repo, type SkillsDay } from "@/lib/repo";
import { useTenantQuery } from "@/lib/use-repo";

const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");

export function Analytics() {
  const [days, setDays] = useState(30);
  const q = useTenantQuery(`analytics-${days}`, (t) => repo.analytics(t, days));
  const d = q.data;
  const sum = (k: "views" | "starts" | "completes" | "passes" | "cta_clicks" | "leads") =>
    d?.days.reduce((n, x) => n + x[k], 0) ?? 0;
  const funnel = [
    { name: "Views", count: sum("views") },
    { name: "Starts", count: sum("starts") },
    { name: "Completed", count: sum("completes") },
    { name: "CTA clicks", count: sum("cta_clicks") },
    { name: "Leads", count: sum("leads") },
  ];
  const totalSessions = d?.attribution.reduce((n, a) => n + a.sessions, 0) ?? 0;
  const sk = useTenantQuery(`skills-${days}`, (t) => repo.skillsStats(t, days));
  const ssum = (k: Exclude<keyof SkillsDay, "day">) => sk.data?.reduce((n, x) => n + x[k], 0) ?? 0;
  return (
    <>
      <PageHeading
        eyebrow="Workspace / performance"
        title="Analytics"
        description="Rolled up hourly from server-side events."
        actions={
          <select
            aria-label="Period"
            className="tap rounded-md border border-input bg-background px-3 text-sm"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
        }
      />
      {q.isLoading ? (
        <p role="status" className="text-muted-foreground">
          Loading…
        </p>
      ) : (
        <>
          <div className="mb-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {[
              ["Start rate", pct(sum("starts"), sum("views"))],
              ["Completion rate", pct(sum("completes"), sum("starts"))],
              ["Pass rate", pct(sum("passes"), sum("completes"))],
              ["Lead opt-in", pct(sum("leads"), sum("completes"))],
            ].map(([label, value]) => (
              <div className="border-b border-border pb-5" key={label}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-3 font-mono text-3xl">{value}</p>
              </div>
            ))}
          </div>
          <section aria-label="Quiz conversion funnel" className="border-y border-border py-6">
            <h2 className="mb-6 text-lg font-semibold">From view to lead</h2>
            <div className="h-72 min-w-0" aria-hidden>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnel} margin={{ left: 0, right: 16 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--kn-muted)", fontSize: 12 }}
                    stroke="var(--kn-border)"
                  />
                  <YAxis
                    tick={{ fill: "var(--kn-muted)", fontSize: 12 }}
                    stroke="var(--kn-border)"
                    width={44}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--kn-surface)",
                      borderColor: "var(--kn-border)",
                      color: "var(--kn-text)",
                    }}
                    cursor={false}
                  />
                  <Bar
                    dataKey="count"
                    fill="var(--kn-accent)"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {funnel.map((f) => (
                <div key={f.name}>
                  <dt className="text-xs text-muted-foreground">{f.name}</dt>
                  <dd className="font-mono text-sm">{f.count}</dd>
                </div>
              ))}
            </dl>
          </section>
          <div className="mt-8 grid min-w-0 gap-8 xl:grid-cols-2">
            <section className="min-w-0">
              <h2 className="mb-4 text-lg font-semibold">Question performance</h2>
              <div className="overflow-x-auto" tabIndex={0} aria-label="Question performance table">
                <table className="w-full min-w-96 text-left text-sm">
                  <thead className="border-b border-border text-xs text-muted-foreground">
                    <tr>
                      <th className="py-3">Question</th>
                      <th>Served</th>
                      <th>Correct</th>
                      <th>Median</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(d?.questions ?? []).map((r) => (
                      <tr className="border-b border-border" key={r.question_id}>
                        <td className="max-w-64 truncate py-4 pr-3" title={r.question_text}>
                          {r.question_text}
                        </td>
                        <td className="pr-3 font-mono">{r.served}</td>
                        <td className="pr-3 font-mono">{pct(r.correct, r.served)}</td>
                        <td className="pr-3 font-mono">
                          {r.median_ms == null ? "—" : `${Math.round(r.median_ms / 1000)}s`}
                        </td>
                        <td>
                          {needsReview(r.served, r.correct) ? (
                            <span className="text-destructive">Needs review</span>
                          ) : r.served < 30 ? (
                            <span className="text-muted-foreground">Too few serves</span>
                          ) : (
                            "Healthy"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!d?.questions.length && (
                  <p className="py-6 text-sm text-muted-foreground">No answers yet.</p>
                )}
              </div>
            </section>
            <section className="min-w-0">
              <h2 className="mb-4 text-lg font-semibold">Where attempts start</h2>
              <dl className="divide-y divide-border">
                {(d?.attribution ?? []).map((a) => (
                  <div className="flex flex-wrap justify-between gap-3 py-4" key={a.origin_host}>
                    <dt className="break-words text-sm text-muted-foreground">{a.origin_host}</dt>
                    <dd className="font-mono text-sm">{pct(a.sessions, totalSessions)}</dd>
                  </div>
                ))}
              </dl>
              {!d?.attribution.length && (
                <p className="py-6 text-sm text-muted-foreground">No attempts in this period.</p>
              )}
            </section>
          </div>
          <section aria-labelledby="skills-h" className="mt-10 border-t border-border pt-8">
            <h2 id="skills-h" className="mb-2 text-lg font-semibold">
              Kenly Skills
            </h2>
            <p className="mb-6 text-sm text-muted-foreground">
              Badge claims, time limits and sponsored offers over the same period.
            </p>
            <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
              {[
                ["Badge codes sent", String(ssum("codes_sent"))],
                ["Badges issued", String(ssum("badges"))],
                ["Claim rate", pct(ssum("badges"), ssum("codes_sent"))],
                ["Over-time attempts", String(ssum("over_time"))],
                ["Extra-time attempts", String(ssum("extra_time"))],
                ["Sponsor impressions", String(ssum("impressions"))],
                ["Sponsor click rate", pct(ssum("clicks"), ssum("impressions"))],
                ["Sponsor opt-ins", String(ssum("sponsor_leads"))],
              ].map(([label, value]) => (
                <div className="border-b border-border pb-5" key={label}>
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className="mt-3 font-mono text-2xl">{value}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Extra time is counted here only. It never appears on a badge.
            </p>
          </section>
        </>
      )}
    </>
  );
}
