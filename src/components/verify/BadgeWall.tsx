import { Link } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import type { BadgeWallResponse } from "@/lib/api";

/** A workspace's public badges. Only badges their holders made public appear here. */
export function BadgeWall({
  tenant,
  search,
  data,
}: {
  tenant: string;
  search: { quiz?: string; cursor?: string };
  data: BadgeWallResponse | null;
}) {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-5xl px-4 py-12">
        <PageHeading
          eyebrow="Badge wall"
          title={data ? `Badges on ${data.tenant_name} quizzes` : "Badge wall"}
          description="People who passed and chose to make their badge public. Each one links to its verify page."
        />
        {!data && (
          <p role="alert" className="text-sm text-muted-foreground">
            This wall is unavailable. Check the address or try again shortly.
          </p>
        )}
        {data && search.quiz && (
          <p className="mb-4 text-sm">
            Showing <span className="font-mono">{search.quiz}</span> ·{" "}
            <Link to="/wall/$tenant" params={{ tenant }} search={{}} className="underline">
              all quizzes
            </Link>
          </p>
        )}
        {data && data.badges.length === 0 && (
          <p className="text-muted-foreground">No public badges yet.</p>
        )}
        {data && data.badges.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.badges.map((b) => (
              <li key={b.code} className="rounded-lg border border-border p-4">
                <Link to="/verify/$code" params={{ code: b.code }} className="block">
                  <span className="block font-semibold">{b.display_name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {b.track} · {b.score_pct}% · {b.quiz_title}
                  </span>
                  <span className="mt-2 block font-mono text-xs text-muted-foreground">
                    {new Date(b.issued_at).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                      timeZone: "UTC",
                    })}
                  </span>
                </Link>
                {!search.quiz && (
                  <Link
                    to="/wall/$tenant"
                    params={{ tenant }}
                    search={{ quiz: b.quiz }}
                    className="mt-1 inline-flex min-h-11 items-center text-xs underline"
                  >
                    More from this quiz
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
        {data?.next_cursor && (
          <Link
            to="/wall/$tenant"
            params={{ tenant }}
            search={{ ...search, cursor: data.next_cursor }}
            className="mt-8 inline-block underline"
          >
            Older badges
          </Link>
        )}
      </div>
    </PublicLayout>
  );
}
