import { useSyncExternalStore } from "react";

// Which quiz the admin is working on, per workspace. A workspace can have several
// quizzes (Kenly's has its whole catalogue); Setup, Quiz editor, Questions and Sponsors
// all follow this choice. Remembered in this browser only; with nothing chosen, or a
// choice that no longer exists, the admin uses the workspace's oldest quiz.

const key = (tenantId: string) => `kenly:quiz:${tenantId}`;
const listeners = new Set<() => void>();
const memory = new Map<string, string>();

function read(tenantId: string): string | null {
  if (!tenantId) return null;
  try {
    return localStorage.getItem(key(tenantId)) ?? memory.get(tenantId) ?? null;
  } catch {
    return memory.get(tenantId) ?? null;
  }
}

/** The chosen quiz id for this workspace, or null for "the oldest one". */
export function selectedQuizId(tenantId: string): string | null {
  return read(tenantId);
}

export function selectQuiz(tenantId: string, quizId: string) {
  memory.set(tenantId, quizId);
  try {
    localStorage.setItem(key(tenantId), quizId);
  } catch {
    /* private mode: the in-memory choice still works for this visit */
  }
  listeners.forEach((l) => l());
}

export function useSelectedQuizId(tenantId: string): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => read(tenantId),
    () => null,
  );
}

/** Picks the chosen quiz from a list, falling back to the first (oldest). */
export function pickQuiz<T extends { id: string }>(quizzes: T[], chosen: string | null): T | null {
  return quizzes.find((q) => q.id === chosen) ?? quizzes[0] ?? null;
}

/** The first free address like `quiz-2`, `quiz-3`, … among the workspace's quizzes. */
export function nextQuizSlug(taken: string[]): string {
  const used = new Set(taken);
  for (let n = 2; ; n++) if (!used.has(`quiz-${n}`)) return `quiz-${n}`;
}
