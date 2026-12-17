// Effective modules mirror the database function quiz_effective_modules (plan document 5).
import type { ProductName, QuizModules } from "@/lib/repo";

export function effectiveModules(products: ProductName[], modules: QuizModules): QuizModules {
  return {
    leads: modules.leads && products.includes("leads"),
    badges: modules.badges && products.includes("skills"),
    sponsors: modules.sponsors,
  };
}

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
    help: "Offers matched to what the person missed, labelled Sponsored. Arrives with Kenly Skills.",
  },
};
