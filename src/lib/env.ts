// Public configuration only. Nothing here is secret: the publishable key is safe because of RLS.
const e = import.meta.env;

export const env = {
  apiUrl: (e["VITE_API_URL"] as string | undefined) ?? "https://api.kenly.dev",
  webUrl: (e["VITE_WEB_URL"] as string | undefined) ?? "https://kenly.dev",
  widgetUrl: (e["VITE_WIDGET_URL"] as string | undefined) ?? "https://cdn.kenly.dev/widget.js",
  supabaseUrl: e["VITE_SUPABASE_URL"] as string | undefined,
  // Supabase publishable key (sb_publishable_…). VITE_SUPABASE_ANON_KEY is the old name, still read.
  supabaseAnonKey: (e["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? e["VITE_SUPABASE_ANON_KEY"]) as
    string | undefined,
};

/** Without Supabase settings the admin runs on in-memory demo data, so it can be explored offline. */
export const isDemo = !env.supabaseUrl || !env.supabaseAnonKey;
