import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useSelectedQuizId } from "@/lib/quiz-selection";

/**
 * Query scoped to the current workspace. The key includes the tenant id and the quiz
 * chosen in the switcher, so every page refetches when either changes.
 */
export function useTenantQuery<T>(
  key: string,
  fn: (tenantId: string) => Promise<T>,
  enabled = true,
) {
  const { workspace } = useAuth();
  const tenantId = workspace?.id ?? "";
  const quizId = useSelectedQuizId(tenantId);
  return useQuery({
    queryKey: [key, tenantId, quizId],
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
