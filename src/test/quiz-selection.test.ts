import { beforeEach, describe, expect, it } from "vitest";
import { nextQuizSlug, pickQuiz, selectQuiz, selectedQuizId } from "@/lib/quiz-selection";

const quizzes = [
  { id: "a", title: "Git" },
  { id: "b", title: "evnx CLI" },
];

describe("quiz selection", () => {
  beforeEach(() => localStorage.clear());

  it("uses the chosen quiz, or the oldest when nothing (or something gone) is chosen", () => {
    expect(pickQuiz(quizzes, "b")?.title).toBe("evnx CLI");
    expect(pickQuiz(quizzes, null)?.title).toBe("Git");
    expect(pickQuiz(quizzes, "archived-one")?.title).toBe("Git");
    expect(pickQuiz([], "b")).toBeNull();
  });

  it("remembers the choice per workspace", () => {
    selectQuiz("t1", "b");
    expect(selectedQuizId("t1")).toBe("b");
    expect(selectedQuizId("t2")).toBeNull();
  });

  it("gives a new quiz the first free address", () => {
    expect(nextQuizSlug(["git-essentials"])).toBe("quiz-2");
    expect(nextQuizSlug(["quiz-2", "quiz-3"])).toBe("quiz-4");
  });
});
