import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LayoutDashboard, ListChecks, Users, ChartNoAxesCombined, Settings, CreditCard, ExternalLink, FilePenLine } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { DemoNotice } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";

const navigation = [
  { to: "/app", label: "Setup", icon: LayoutDashboard },
  { to: "/app/quiz", label: "Quiz editor", icon: FilePenLine },
  { to: "/app/questions", label: "Questions", icon: ListChecks },
  { to: "/app/leads", label: "Leads", icon: Users },
  { to: "/app/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { to: "/app/settings", label: "Settings", icon: Settings },
  { to: "/app/billing", label: "Billing", icon: CreditCard },
] as const;

export function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen">
    <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:p-3 focus:text-primary-foreground">Skip to content</a>
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border px-4 lg:px-8"><Logo /><div className="flex items-center gap-2"><Button asChild variant="ghost" aria-label="Public site" title="Public site"><Link to="/"><ExternalLink /></Link></Button><ThemeToggle /></div></header>
    <div className="grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[220px_1fr]">
      <aside className="border-b border-border bg-card p-3 lg:border-b-0 lg:border-r"><label className="mb-4 block"><span className="mb-2 block px-2 font-mono text-xs text-muted-foreground">WORKSPACE</span><select aria-label="Workspace" className="tap w-full rounded-md border border-input bg-background px-3 text-sm"><option>Acme · Demo workspace</option></select></label>
        <nav aria-label="Admin navigation" className="flex flex-wrap gap-1 lg:flex-col">{navigation.map(({ to, label, icon: Icon }) => <Button key={to} asChild variant="ghost" className="justify-start"><Link to={to} activeOptions={{ exact: true }} activeProps={{ className: "bg-muted text-accent-text" }}><Icon />{label}</Link></Button>)}</nav>
        <p className="mt-6 hidden px-2 font-mono text-xs text-muted-foreground lg:block">DEVPROOF / WORKSPACE</p>
      </aside><main id="admin-main" className="min-w-0 px-4 py-8 lg:px-10"><div className="mx-auto max-w-6xl"><DemoNotice />{children}</div></main>
    </div>
  </div>;
}