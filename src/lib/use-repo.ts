import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";

/** Query scoped to the current workspace; the key always includes the tenant id. */
export function useTenantQuery<T>(
  key: string,
  fn: (tenantId: string) => Promise<T>,
  enabled = true,
) {
  const { workspace } = useAuth();
  const tenantId = workspace?.id ?? "";
  return useQuery({
    queryKey: [key, tenantId],
    queryFn: () => fn(tenantId),
    enabled: enabled && !!tenantId,
  });
}

/** Mutation that refreshes the listed query keys when it succeeds. */
export function useAction<A, R>(fn: (args: A) => Promise<R>, invalidate: string[] = []) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => Promise.all(invalidate.map((k) => qc.invalidateQueries({ queryKey: [k] }))),
  });
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : e ? String(e) : "");
