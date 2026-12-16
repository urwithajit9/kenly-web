import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Clock, Search, Terminal } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DemoNotice, PageHeading } from "@/components/layout/PageHeading";
import { demoQuizzes } from "@/lib/demo-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function DirectoryList({ search, category }: { search: string; category: string }) {
  const navigate = useNavigate({ from: "/directory" });
  const results = demoQuizzes.filter(q => `${q.title} ${q.product} ${q.description}`.toLowerCase().includes(search.toLowerCase()) && (!category || q.category === category));
  return <PublicLayout><div className="mx-auto max-w-6xl px-4 py-12">
    <PageHeading eyebrow="Developer skill directory" title="Find your next challenge" description="Explore product quizzes. Put your knowledge to work." />
    <DemoNotice>Example listings; the live directory is not connected.</DemoNotice>
    <div className="mb-8 flex flex-col gap-4 sm:flex-row"><div className="relative flex-1"><Search aria-hidden className="absolute left-3 top-3 size-5 text-muted-foreground" /><Input aria-label="Search quizzes" placeholder="Search products or quizzes…" value={search} className="pl-10" onChange={e => void navigate({ search: prev => ({ ...prev, search: e.target.value }) })} /></div>
      <select aria-label="Filter by category" className="tap rounded-md border border-input bg-background px-3 text-sm" value={category} onChange={e => void navigate({ search: prev => ({ ...prev, category: e.target.value }) })}><option value="">All categories</option>{["Developer tools", "APIs", "Data", "Infrastructure"].map(c => <option key={c}>{c}</option>)}</select>
    </div>
    <p className="mb-4 font-mono text-xs text-muted-foreground">{results.length} CHALLENGES</p>
    <ul className="grid gap-4 md:grid-cols-2">{results.map(q => <li key={q.slug} className="flex flex-col rounded-lg border border-border bg-card p-6">
      <div className="flex items-center justify-between"><div className="flex size-11 items-center justify-center rounded-md border border-border bg-muted font-mono font-semibold text-accent-text">{q.initials}</div><span className="font-mono text-xs text-muted-foreground">{q.category}</span></div>
      <p className="mt-5 text-sm text-muted-foreground">{q.product}</p><h2 className="mt-1 text-xl font-semibold">{q.title}</h2><p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{q.description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><span className="flex items-center gap-2 text-xs text-muted-foreground"><Clock className="size-4" aria-hidden />{q.minutes} min · {q.questions} questions</span><Button asChild variant="ghost"><Link to="/directory/$tenant/$quiz" params={{ tenant: q.tenant, quiz: q.slug }}>View quiz <ArrowUpRight /></Link></Button></div>
    </li>)}</ul>
    {results.length === 0 && <div className="py-16 text-center"><Terminal className="mx-auto size-8 text-muted-foreground" aria-hidden /><h2 className="mt-4 text-xl font-semibold">No quizzes found</h2><Button className="mt-5" variant="outline" onClick={() => void navigate({ search: { search: "", category: "" } })}>Clear filters</Button></div>}
  </div></PublicLayout>;
}