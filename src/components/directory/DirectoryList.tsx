import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, ListChecks, Search, Terminal } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { PageHeading } from "@/components/layout/PageHeading";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { DirectoryEntry } from "@/lib/api";

const initials = (s: string) =>
  s
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export function DirectoryList({
  search,
  items,
  error,
}: {
  search: string;
  items: DirectoryEntry[];
  error: string | null;
}) {
  const navigate = useNavigate({ from: "/directory" });
  const [text, setText] = useState(search);
  useEffect(() => {
    const t = setTimeout(
      () => text !== search && void navigate({ search: { search: text }, replace: true }),
      300,
    );
    return () => clearTimeout(t);
  }, [text, search, navigate]);
  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <PageHeading
          eyebrow="Developer skill directory"
          title="Find your next challenge"
          description="Short quizzes written by the teams behind the tools. Listed products have proven they own their domain."
        />
        <div className="relative mb-8">
          <Search aria-hidden className="absolute left-3 top-3 size-5 text-muted-foreground" />
          <Input
            aria-label="Search quizzes"
            placeholder="Search products or quizzes…"
            value={text}
            className="pl-10"
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        {error && (
          <p role="alert" className="mb-6 border-l-2 border-destructive bg-muted p-4 text-sm">
            The directory could not load: {error}
          </p>
        )}
        <p className="mb-4 font-mono text-xs text-muted-foreground">{items.length} CHALLENGES</p>
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((q) => (
            <li
              key={`${q.tenant}/${q.quiz}`}
              className="flex flex-col rounded-lg border border-border bg-card p-6"
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex size-11 items-center justify-center rounded-md border-2 bg-muted font-mono font-semibold text-accent-text"
                  style={{ borderColor: q.brand_color }}
                >
                  {initials(q.product_name)}
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {q.completions_30d} attempts this month
                </span>
              </div>
              <p className="mt-5 text-sm text-muted-foreground">
                {q.product_name} · by {q.tenant_name}
              </p>
              <h2 className="mt-1 text-xl font-semibold">{q.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{q.description}</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ListChecks className="size-4" aria-hidden />
                  Beginner · Expert · Master
                </span>
                <Button asChild variant="ghost">
                  <Link to="/directory/$tenant/$quiz" params={{ tenant: q.tenant, quiz: q.quiz }}>
                    View quiz <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
        {!items.length && !error && (
          <div className="py-16 text-center">
            <Terminal className="mx-auto size-8 text-muted-foreground" aria-hidden />
            <h2 className="mt-4 text-xl font-semibold">No quizzes found</h2>
            {search && (
              <Button className="mt-5" variant="outline" onClick={() => setText("")}>
                Clear search
              </Button>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
