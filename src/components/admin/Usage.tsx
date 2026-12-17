import { PageHeading } from "@/components/layout/PageHeading";
import { repo } from "@/lib/repo";
import { useTenantQuery } from "@/lib/use-repo";

export function Usage() {
  const u = useTenantQuery("usage", repo.usage);
  const used = u.data?.used ?? 0;
  const ceiling = u.data?.ceiling ?? 0;
  const share = ceiling ? Math.min(100, Math.round((used / ceiling) * 100)) : 0;
  return (
    <>
      <PageHeading
        eyebrow="Workspace / usage"
        title="Usage"
        description="DevProof is free for every product. The monthly limit only protects the service from abuse."
      />
      <section className="max-w-2xl border-y border-border py-8">
        <h2 className="font-semibold">Quiz attempts this month</h2>
        <p className="mt-4 font-mono text-3xl">
          {u.isLoading ? "…" : used.toLocaleString()}{" "}
          <span className="text-sm text-muted-foreground">/ {ceiling.toLocaleString()}</span>
        </p>
        <div
          className="mt-5 h-2 w-full rounded-sm bg-muted"
          role="progressbar"
          aria-label="Share of monthly limit used"
          aria-valuenow={share}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className={`h-2 rounded-sm ${share >= 80 ? "bg-destructive" : "bg-primary"}`}
            style={{ width: `${share}%` }}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          The count resets on the first day of each month (UTC). Owners get an email at 80% and at
          100%. At the limit, new attempts pause until the month resets; reply to that email if your
          traffic is genuine and the limit will be raised.
        </p>
      </section>
    </>
  );
}
