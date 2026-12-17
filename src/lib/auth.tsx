// Admin session and current workspace. In demo mode a fake owner is signed in.
import type { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isDemo } from "@/lib/env";
import { repo, type Workspace } from "@/lib/repo";
import { supabase } from "@/lib/supabase";

interface AuthState {
  ready: boolean;
  signedIn: boolean;
  email: string | null;
  workspaces: Workspace[];
  workspace: Workspace | null;
  selectWorkspace(id: string): void;
  signOut(): Promise<void>;
  refreshWorkspaces(): Promise<unknown>;
}

const Ctx = createContext<AuthState | null>(null);
const KEY = "dp-workspace";

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(isDemo);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    try {
      setSelected(localStorage.getItem(KEY));
    } catch {
      /* storage unavailable */
    }
    if (isDemo) return;
    const db = supabase();
    db.auth.getSession().then(({ data }) => (setSession(data.session), setReady(true)));
    const { data } = db.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const signedIn = isDemo || !!session;
  const ws = useQuery({
    queryKey: ["workspaces", session?.user.id ?? "demo"],
    queryFn: () => repo.listWorkspaces(),
    enabled: ready && signedIn,
  });
  const workspaces = useMemo(() => ws.data ?? [], [ws.data]);
  const workspace = workspaces.find((w) => w.id === selected) ?? workspaces[0] ?? null;

  const value = useMemo<AuthState>(
    () => ({
      ready: ready && (!signedIn || ws.isFetched),
      signedIn,
      email: isDemo ? "owner@acme.example.com" : (session?.user.email ?? null),
      workspaces,
      workspace,
      selectWorkspace(id) {
        setSelected(id);
        try {
          localStorage.setItem(KEY, id);
        } catch {
          /* storage unavailable */
        }
        void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "workspaces" });
      },
      async signOut() {
        if (!isDemo) await supabase().auth.signOut();
        qc.clear();
      },
      refreshWorkspaces: () => ws.refetch(),
    }),
    [ready, signedIn, session, workspaces, workspace, ws, qc],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used inside AuthProvider");
  return v;
}

/** The current workspace id; admin screens render only once it exists. */
export function useTenantId(): string {
  const { workspace } = useAuth();
  if (!workspace) throw new Error("No workspace selected");
  return workspace.id;
}
