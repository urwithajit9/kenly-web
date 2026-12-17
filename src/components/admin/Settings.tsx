import { useState } from "react";
import { KeyRound, UserPlus } from "lucide-react";
import { Consent, Webhooks } from "./SettingsHooks";
import { Products } from "./SettingsProducts";
import { PageHeading } from "@/components/layout/PageHeading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyCode } from "@/components/ui/CopyCode";
import { useAuth } from "@/lib/auth";
import { repo } from "@/lib/repo";
import { errorText, useAction, useTenantQuery } from "@/lib/use-repo";

const TABS = ["Products", "Members", "API keys", "Webhooks", "Consent"] as const;

export function Settings() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Products");
  return (
    <>
      <PageHeading
        eyebrow="Workspace / configuration"
        title="Settings"
        description="Product details and domain proof are in Setup."
      />
      <div
        role="tablist"
        aria-label="Settings section"
        className="mb-8 flex flex-wrap gap-2 border-b border-border pb-4"
      >
        {TABS.map((t) => (
          <Button
            key={t}
            role="tab"
            aria-selected={tab === t}
            variant={tab === t ? "secondary" : "ghost"}
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      <div className="max-w-3xl" role="tabpanel">
        {tab === "Products" ? (
          <Products />
        ) : tab === "Members" ? (
          <Members />
        ) : tab === "API keys" ? (
          <ApiKeys />
        ) : tab === "Webhooks" ? (
          <Webhooks />
        ) : (
          <Consent />
        )}
      </div>
    </>
  );
}

function Members() {
  const { workspace } = useAuth();
  const members = useTenantQuery("members", repo.listMembers);
  const add = useAction(
    ({ email, role }: { email: string; role: "admin" | "viewer" }) =>
      repo.addMember(workspace!.id, email, role),
    ["members"],
  );
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "viewer">("admin");
  return (
    <section>
      <h2 className="mb-5 text-xl font-semibold">Members</h2>
      <ul className="divide-y divide-border border-y border-border">
        {(members.data ?? []).map((m) => (
          <li key={m.user_id} className="flex flex-wrap justify-between gap-4 py-4">
            <span>{m.email ?? m.user_id}</span>
            <span className="font-mono text-sm capitalize">{m.role}</span>
          </li>
        ))}
      </ul>
      {workspace!.role === "owner" && (
        <form
          className="mt-6 flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            add.mutate({ email, role }, { onSuccess: () => setEmail("") });
          }}
        >
          <label className="min-w-56 flex-1 text-sm">
            Email
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2"
            />
          </label>
          <label className="text-sm">
            Role
            <select
              className="tap mt-2 block rounded-md border border-input bg-background px-3"
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "viewer")}
            >
              <option value="admin">Admin</option>
              <option value="viewer">Viewer (no leads)</option>
            </select>
          </label>
          <Button type="submit" disabled={add.isPending}>
            <UserPlus />
            Add member
          </Button>
        </form>
      )}
      <p className="mt-3 text-sm text-muted-foreground">
        People need to sign in to Kenly once before you can add them.
      </p>
      {add.error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {errorText(add.error)}
        </p>
      )}
    </section>
  );
}

function ApiKeys() {
  const { workspace } = useAuth();
  const keys = useTenantQuery("api-keys", repo.listApiKeys);
  const create = useAction((name: string) => repo.createApiKey(workspace!.id, name), ["api-keys"]);
  const revoke = useAction((id: string) => repo.revokeApiKey(id), ["api-keys"]);
  const [name, setName] = useState("");
  return (
    <section>
      <KeyRound className="mb-4 size-6 text-accent-text" aria-hidden />
      <h2 className="text-xl font-semibold">API keys</h2>
      <p className="mt-3 text-sm text-muted-foreground">
        Keys can read your leads with <code className="font-mono">GET /v1/leads</code> and your
        badges with <code className="font-mono">GET /v1/badges</code>. A new key is shown once.
      </p>
      <form
        className="mt-5 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          create.mutate(name, { onSuccess: () => setName("") });
        }}
      >
        <label className="min-w-56 flex-1 text-sm">
          Key name
          <Input
            required
            maxLength={60}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2"
            placeholder="CRM sync"
          />
        </label>
        <Button type="submit" disabled={create.isPending}>
          Create API key
        </Button>
      </form>
      {create.data && (
        <div className="mt-4">
          <CopyCode
            label="Your new key (copy it now, it will not be shown again)"
            code={create.data}
          />
        </div>
      )}
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {(keys.data ?? []).map((k) => (
          <li key={k.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p>{k.name}</p>
              <p className="font-mono text-xs text-muted-foreground">
                {k.key_prefix}… ·{" "}
                {k.revoked_at
                  ? "revoked"
                  : k.last_used_at
                    ? `last used ${new Date(k.last_used_at).toLocaleDateString()}`
                    : "never used"}
              </p>
            </div>
            {!k.revoked_at && (
              <Button variant="ghost" size="sm" onClick={() => revoke.mutate(k.id)}>
                Revoke
              </Button>
            )}
          </li>
        ))}
      </ul>
      {(create.error || revoke.error) && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {errorText(create.error ?? revoke.error)}
        </p>
      )}
    </section>
  );
}
