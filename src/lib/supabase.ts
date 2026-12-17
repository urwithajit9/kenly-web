// Admin data access: supabase-js with the anon key and the signed-in member's JWT, under RLS.
// Never use a service-role key in this repository.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, isDemo } from "@/lib/env";

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (isDemo) throw new Error("Supabase is not configured (demo mode)");
  client ??= createClient(env.supabaseUrl!, env.supabaseAnonKey!, {
    auth: {
      persistSession: true,
      storage: typeof window === "undefined" ? undefined : window.localStorage,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  });
  return client;
}
