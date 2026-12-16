// Public configuration only. Nothing here is secret: the anon key is safe because of RLS.
const e = import.meta.env;

export const env = {
  apiUrl: (e["VITE_API_URL"] as string | undefined) ?? "https://api.devproof.dev",
  webUrl: (e["VITE_WEB_URL"] as string | undefined) ?? "https://devproof.dev",
  widgetUrl: (e["VITE_WIDGET_URL"] as string | undefined) ?? "https://cdn.devproof.dev/widget.js",
  supabaseUrl: e["VITE_SUPABASE_URL"] as string | undefined,
  supabaseAnonKey: e["VITE_SUPABASE_ANON_KEY"] as string | undefined,
};

/** Without Supabase settings the admin runs on in-memory demo data, so it can be explored offline. */
export const isDemo = !env.supabaseUrl || !env.supabaseAnonKey;
