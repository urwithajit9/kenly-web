import { useState } from "react";
import { LogIn, Mail } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { repo } from "@/lib/repo";
import { supabase } from "@/lib/supabase";
import { normaliseWebsite } from "@/lib/website";

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Logo />
        <h1 className="mt-8 text-2xl font-semibold">{title}</h1>
        {children}
      </div>
    </div>
  );
}

export function SignIn() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const redirectTo = typeof window === "undefined" ? undefined : `${window.location.origin}/app`;
  async function magicLink(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const { error } = await supabase().auth.signInWithOtp({
      email,
      options: redirectTo ? { emailRedirectTo: redirectTo } : {},
    });
    if (error) return (setState("error"), setMessage(error.message));
    setState("sent");
  }
  async function github() {
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "github",
      options: redirectTo ? { redirectTo } : {},
    });
    if (error) {
      setState("error");
      setMessage(error.message);
    }
  }
  return (
    <Shell title="Sign in to your workspace">
      <p className="mt-2 text-sm text-muted-foreground">
        No password needed. Kenly is free for every product.
      </p>
      <Button className="mt-6 w-full" variant="outline" onClick={() => void github()}>
        <LogIn />
        Continue with GitHub
      </Button>
      <form onSubmit={magicLink} className="mt-6 space-y-3 border-t border-border pt-6">
        <label className="block text-sm">
          Work email
          <Input
            className="mt-2"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <Button type="submit" className="w-full" disabled={state === "sending"}>
          <Mail />
          Email me a sign-in link
        </Button>
      </form>
      <p role="status" className="mt-4 text-sm text-muted-foreground">
        {state === "sent" ? `Check ${email} for your sign-in link.` : ""}
      </p>
      {state === "error" && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {message}
        </p>
      )}
    </Shell>
  );
}

const toSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);

export function CreateWorkspace({ onDone }: { onDone?: () => void }) {
  const { refreshWorkspaces, selectWorkspace, signOut } = useAuth();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const site = normaliseWebsite(website);
    if (!site) {
      setError("Enter your product's website, like https://example.com.");
      return;
    }
    setBusy(true);
    try {
      const id = await repo.createWorkspace(name.trim(), slug, site.href);
      await refreshWorkspaces();
      selectWorkspace(id);
      onDone?.();
    } catch (x) {
      const m = (x as Error).message;
      setError(
        m.includes("duplicate") || m.includes("unique")
          ? "That address is taken, try another."
          : m.includes("website must be")
            ? "Enter your product's website, like https://example.com."
            : m,
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell title="Create your workspace">
      <p className="mt-2 text-sm text-muted-foreground">
        A workspace holds your product, quizzes and leads. The address appears in your quiz links;
        quizzes can run on your website once it is set.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm">
          Company or project name
          <Input
            className="mt-2"
            required
            maxLength={120}
            value={name}
            onChange={(e) => (setName(e.target.value), setSlug(toSlug(e.target.value)))}
          />
        </label>
        <label className="block text-sm">
          Address
          <Input
            className="mt-2 font-mono"
            required
            pattern="[a-z0-9][a-z0-9\-]{1,62}"
            value={slug}
            onChange={(e) => setSlug(toSlug(e.target.value))}
          />
          <span className="mt-1 block text-xs text-muted-foreground">
            kenly.dev/q/{slug || "your-name"}/…
          </span>
        </label>
        <label className="block text-sm">
          Product website
          <Input
            className="mt-2"
            required
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="https://example.com"
            maxLength={300}
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <span className="mt-1 block text-xs text-muted-foreground">
            Quizzes can be embedded on this site. Add more domains later in Settings.
          </span>
        </label>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          Create workspace
        </Button>
      </form>
      <Button variant="link" className="mt-4 px-0" onClick={() => void signOut()}>
        Sign out
      </Button>
    </Shell>
  );
}
