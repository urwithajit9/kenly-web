// Hosting in the live admin: placements are rows under RLS; the quiz list and numbers come from
// security-definer functions that check the caller's role (hostable_quizzes, host_stats).
import { supabase } from "@/lib/supabase";
import { check } from "./live-util";
import type { HostPlacement, HostStat, HostableQuiz, Repo } from "./types";

const COLS = "id, quiz_id, headline, body, cta_type, cta_label, cta_value, next_quiz_ids, status";

export const liveHosting: Pick<
  Repo,
  | "listHostable"
  | "listPlacements"
  | "savePlacement"
  | "setPlacementStatus"
  | "deletePlacement"
  | "hostStats"
> = {
  async listHostable(tenantId) {
    return check(
      await supabase().rpc("hostable_quizzes", { p_tenant: tenantId }),
    ) as HostableQuiz[];
  },
  async listPlacements(tenantId) {
    return check(
      await supabase()
        .from("host_placements")
        .select(COLS)
        .eq("tenant_id", tenantId)
        .order("created_at"),
    ) as HostPlacement[];
  },
  async savePlacement(tenantId, input, id) {
    const db = supabase().from("host_placements");
    const r = id
      ? await db.update(input).eq("id", id).select(COLS).single()
      : await db
          .insert({ ...input, tenant_id: tenantId })
          .select(COLS)
          .single();
    return check(r) as HostPlacement;
  },
  async setPlacementStatus(id, status) {
    check(await supabase().from("host_placements").update({ status }).eq("id", id));
  },
  async deletePlacement(id) {
    check(await supabase().from("host_placements").delete().eq("id", id));
  },
  async hostStats(tenantId, days) {
    const rows = check(
      await supabase().rpc("host_stats", { p_tenant: tenantId, p_days: days }),
    ) as HostStat[];
    return rows.map((r) => ({
      ...r,
      started: Number(r.started),
      completed: Number(r.completed),
      passed: Number(r.passed),
      badges: Number(r.badges),
    }));
  },
};
