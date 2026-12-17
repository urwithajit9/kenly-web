// Effective modules mirror the database function quiz_effective_modules (plan document 5).
import type { ProductName, QuizModules } from "@/lib/repo";

export function effectiveModules(products: ProductName[], modules: QuizModules): QuizModules {
  return {
    leads: modules.leads && products.includes("leads"),
    badges: modules.badges && products.includes("skills"),
    sponsors: modules.sponsors,
  };
}

/** Sponsors are not tied to a product: owners may show them on Leads quizzes too (plan document 5). */
export const UNGATED: (keyof QuizModules)[] = ["sponsors"];

export const SOURCE_INFO = {
  own: "Only your own offers (Sponsors page)",
  marketplace: "Only Kenly's reviewed marketplace offers",
  both: "Your own offers first, then the marketplace",
} as const;

export const MODULE_INFO: Record<
  keyof QuizModules,
  { label: string; product: ProductName; help: string }
> = {
  leads: {
    label: "Leads",
    product: "leads",
    help: "Score-band calls to action, product hooks on missed questions, and the email opt-in.",
  },
  badges: {
    label: "Badges",
    product: "skills",
    help: "Passing attempts can claim a signed badge with a public verify page.",
  },
  sponsors: {
    label: "Sponsored recommendations",
    product: "skills",
    help: "One offer matched to the topics the person missed, labelled Sponsored. Never changes the score or the badge.",
  },
};
