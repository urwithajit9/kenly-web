import type { ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/brand/ThemeToggle";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-glass bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2">
          <Logo />
          <nav
            aria-label="Main navigation"
            className="order-3 flex w-full flex-wrap justify-center gap-1 border-t border-border pt-2 sm:order-none sm:w-auto sm:border-0 sm:pt-0"
          >
            <Button asChild variant="ghost">
              <Link
                to="/directory"
                search={{ search: "" }}
                activeProps={{ className: "text-accent-text" }}
              >
                Directory
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/docs" activeProps={{ className: "text-accent-text" }}>
                Embed guide
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/app">Workspace</Link>
            </Button>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} DevProof</span>
          <span>Free for every product. No cookies. No trackers.</span>
          <span className="flex gap-1">
            <Button asChild variant="link">
              <Link to="/privacy">Privacy preferences</Link>
            </Button>
            <Button asChild variant="link">
              <Link to="/privacy/confirm">Privacy requests</Link>
            </Button>
          </span>
        </div>
      </footer>
    </div>
  );
}
