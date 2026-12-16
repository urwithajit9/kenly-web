import { supabase } from "@/lib/supabase";

/** Throw Supabase errors with a readable message. */
export function check<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}

export async function accessToken(): Promise<string> {
  const { data } = await supabase().auth.getSession();
  if (!data.session) throw new Error("Your session has ended, sign in again");
  return data.session.access_token;
}
