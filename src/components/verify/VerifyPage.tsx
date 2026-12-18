import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CircleHelp, Lock, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyCode } from "@/components/ui/CopyCode";
import { ScoreRing } from "@/components/brand/ScoreRing";
import { ShareBadge } from "@/components/verify/ShareBadge";
import { api, unwrap, type VerifyResponse } from "@/lib/api";
import { env } from "@/lib/env";

const COPY = {
  valid: [ShieldCheck, "Valid badge", "This record matches what Kenly issued."],
  revoked: [ShieldX, "Badge revoked", "This badge is no longer valid."],
  private: [Lock, "Private badge", "The holder has chosen not to share the details."],
  unknown: [CircleHelp, "Badge not found", "No badge uses this code."],
  altered: [
    ShieldAlert,
    "Record altered",
    "This record no longer matches its signature, so it cannot be trusted.",
  ],
} as const;

function beacon(code: string, channel: string) {
  try {
    navigator.sendBeacon?.(
      `${env.apiUrl}/v1/beacons`,
      new Blob([JSON.stringify({ name: "cert_share", code, props: { channel } })], {
        type: "text/plain",
      }),
    );
  } catch {
    /* never block sharing */
  }
}

export function VerifyPage({ code, data }: { code: string; data: VerifyResponse | null }) {
  const state = data?.state ?? "unknown";
  const [Icon, title, line] = COPY[state];
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const [reported, setReported] = useState("");
  const pageUrl = `${env.webUrl}/verify/${code}`;
  const image = `${env.apiUrl}/v1/verify/${code}/badge.png`;
  // On the page the SVG draws at once; the PNG is for READMEs, emails and share previews.
  const preview = `${env.apiUrl}/v1/verify/${code}/badge.svg`;
  async function report(e: React.FormEvent) {
    e.preventDefault();
    try {
      await unwrap(
        api.POST("/v1/verify/{code}/report", { params: { path: { code } }, body: { reason } }),
      );
      setReported("Thanks. The report was sent to moderation.");
      setReporting(false);
    } catch (x) {
      setReported((x as Error).message);
    }
  }
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-12">
        <PageHeading eyebrow="Badge verification" title={title} />
        {!data && (
          <p role="alert" className="mb-6 text-sm text-muted-foreground">
            Verification is unavailable right now. Try again shortly.
          </p>
        )}
        <div className="mb-8 flex items-center gap-3 border-y border-border py-4">
          <Icon
            className={`size-6 ${state === "valid" ? "text-success" : state === "altered" || state === "revoked" ? "text-destructive" : "text-muted-foreground"}`}
            aria-hidden
          />
          <p>
            {line}
            {state === "revoked" && data?.revoked_reason ? ` Reason: ${data.revoked_reason}` : ""}
          </p>
        </div>
        {data && (state === "valid" || state === "revoked" || state === "altered") && (
          <div className="grid gap-10 md:grid-cols-2">
            <div>
              <div className="flex flex-wrap items-center gap-6">
                <ScoreRing score={data.score_pct ?? 0} />
                <div>
                  <h2 className="text-2xl font-semibold">{data.display_name}</h2>
                  <p className="mt-2 text-muted-foreground">
                    Passed the {data.track} track of {data.quiz_title}
                  </p>
                </div>
              </div>
              <dl className="mt-8 grid grid-cols-2 gap-6">
                {[
                  ["Product", data.product_name],
                  ["Questions", String(data.total_questions)],
                  [
                    "Issued",
                    data.issued_at
                      ? // UTC, so the page, the badge image and the signed record show the same date.
                        `${new Date(data.issued_at).toLocaleDateString(undefined, {
                          dateStyle: "long",
                          timeZone: "UTC",
                        })} (UTC)`
                      : "",
                  ],
                  ["Assessment by", data.tenant_name],
                  ...(data.host_domain ? [["Taken on", data.host_domain]] : []),
                  ["Holder", data.email_verified ? "Email confirmed" : "Not confirmed"],
                  ["Badge code", code],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs text-muted-foreground">{k}</dt>
                    <dd className="mt-1 break-all font-mono text-sm">{v}</dd>
                  </div>
                ))}
              </dl>
              {data.tenant_slug && (
                <p className="mt-6 text-sm">
                  <Link
                    to="/wall/$tenant"
                    params={{ tenant: data.tenant_slug }}
                    className="inline-flex min-h-11 items-center underline"
                  >
                    More badges from {data.tenant_name}
                  </Link>
                </p>
              )}
              <p className="mt-6 text-xs text-muted-foreground">
                Scored on the Kenly server from a pool of questions. Not a certification or a
                proctored exam.
              </p>
            </div>
            <div>
              {state === "valid" && (
                <img
                  src={preview}
                  alt={`Badge image for ${data.display_name}`}
                  width={1200}
                  height={630}
                  className="w-full rounded-lg border border-border"
                />
              )}
            </div>
          </div>
        )}
        {state === "valid" && (
          <section className="mt-10 space-y-4">
            <h2 className="font-semibold">Share</h2>
            <ShareBadge
              pageUrl={pageUrl}
              code={code}
              track={data!.track!}
              quizTitle={data!.quiz_title!}
              scorePct={data!.score_pct!}
              issuedAt={data!.issued_at!}
              onShare={(channel) => beacon(code, channel)}
            />
            <CopyCode
              label="README badge markdown"
              code={`[![Kenly: ${data!.track} track, ${data!.score_pct}%](${image})](${pageUrl})`}
            />
          </section>
        )}
        {state === "valid" && data?.sponsored && (
          // Kept apart from the record, below it, and always labelled (plan document 5).
          <aside
            aria-label="Sponsored"
            className="mt-12 max-w-xl rounded-lg border border-dashed border-border p-4 text-sm"
          >
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Sponsored · {data.sponsored.sponsor_name} · not part of this badge
            </p>
            <p className="mt-2 font-semibold">{data.sponsored.title}</p>
            {data.sponsored.body && (
              <p className="mt-1 text-muted-foreground">{data.sponsored.body}</p>
            )}
            <a
              className="mt-2 inline-flex min-h-11 items-center underline"
              href={data.sponsored.click_url}
              target="_blank"
              rel="sponsored noopener noreferrer"
            >
              {data.sponsored.cta_label}
            </a>
          </aside>
        )}
        {data && state !== "unknown" && (
          <div className="mt-8">
            {!reporting ? (
              <Button variant="ghost" onClick={() => setReporting(true)}>
                Report this badge
              </Button>
            ) : (
              <form onSubmit={report} className="max-w-lg space-y-3">
                <label className="block text-sm">
                  What is wrong?
                  <Textarea
                    required
                    minLength={3}
                    maxLength={500}
                    className="mt-2"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </label>
                <Button type="submit" size="sm">
                  Send report
                </Button>
              </form>
            )}
            <p role="status" className="mt-2 text-sm text-muted-foreground">
              {reported}
            </p>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
