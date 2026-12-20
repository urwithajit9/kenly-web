import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ChartNoAxesCombined,
  ExternalLink,
  FilePenLine,
  Gauge,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Globe,
  Megaphone,
  Plus,
  Settings,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { CreateWorkspace, SignIn } from "@/components/admin/AuthScreens";
import { QuizSwitcher } from "@/components/admin/QuizSwitcher";
import { DemoNotice } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { AuthProvider, useAuth } from "@/lib/auth";
import { isDemo } from "@/lib/env";

const navigation = [
  { to: "/app", label: "Setup", icon: LayoutDashboard },
  { to: "/app/quiz", label: "Quiz editor", icon: FilePenLine },
  { to: "/app/questions", label: "Questions", icon: ListChecks },
  { to: "/app/leads", label: "Leads", icon: Users },
  { to: "/app/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { to: "/app/sponsors", label: "Sponsors", icon: Megaphone },
  { to: "/app/hosting", label: "Hosting", icon: Globe },
  { to: "/app/settings", label: "Settings", icon: Settings },
  { to: "/app/usage", label: "Usage", icon: Gauge },
] as const;

export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Gate>{children}</Gate>
    </AuthProvider>
  );
}

function Gate({ children }: { children: ReactNode }) {
  const { ready, signedIn, workspace } = useAuth();
  const [creating, setCreating] = useState(false);
  if (!ready)
    return (
      <p role="status" className="p-10 font-mono text-sm text-muted-foreground">
        Loading workspace…
      </p>
    );
  if (!signedIn) return <SignIn />;
  if (!workspace || creating) return <CreateWorkspace onDone={() => setCreating(false)} />;
  return <Frame onNewWorkspace={() => setCreating(true)}>{children}</Frame>;
}

function Frame({ children, onNewWorkspace }: { children: ReactNode; onNewWorkspace: () => void }) {
  const { workspaces, workspace, selectWorkspace, signOut, email } = useAuth();
  return (
    <div className="min-h-screen">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:p-3 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border px-4 lg:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">{email}</span>
          <Button asChild variant="ghost" aria-label="Public site" title="Public site">
            <Link to="/">
              <ExternalLink />
            </Link>
          </Button>
          <ThemeToggle />
          <Button
            variant="ghost"
            aria-label="Sign out"
            title="Sign out"
            onClick={() => void signOut()}
          >
            <LogOut />
          </Button>
        </div>
      </header>
      <div className="grid lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[220px_1fr]">
        <aside className="border-b border-border bg-card p-3 lg:border-b-0 lg:border-r">
          <label className="mb-2 block">
            <span className="mb-2 block px-2 font-mono text-xs text-muted-foreground">
              WORKSPACE
            </span>
            <select
              aria-label="Workspace"
              className="tap w-full rounded-md border border-input bg-background px-3 text-sm"
              value={workspace?.id}
              onChange={(e) => selectWorkspace(e.target.value)}
            >
              {workspaces.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} · {w.role}
                </option>
              ))}
            </select>
          </label>
          <Button variant="ghost" size="sm" className="mb-4 justify-start" onClick={onNewWorkspace}>
            <Plus />
            New workspace
          </Button>
          <QuizSwitcher />
          <nav aria-label="Admin navigation" className="flex flex-wrap gap-1 lg:flex-col">
            {navigation.map(({ to, label, icon: Icon }) => (
              <Button key={to} asChild variant="ghost" className="justify-start">
                <Link
                  to={to}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: "bg-muted text-accent-text" }}
                >
                  <Icon />
                  {label}
                </Link>
              </Button>
            ))}
          </nav>
        </aside>
        <main id="admin-main" className="min-w-0 px-4 py-8 lg:px-10">
          <div className="mx-auto max-w-6xl">
            {isDemo && (
              <DemoNotice>
                Demo mode: Supabase is not configured, so this workspace runs on sample data in your
                browser and resets on reload.
              </DemoNotice>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
