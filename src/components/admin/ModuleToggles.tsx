import { Link } from "@tanstack/react-router";
import { MODULE_INFO } from "@/lib/modules";
import type { ProductName, QuizModules } from "@/lib/repo";

/** Per-quiz module switches. A module whose product the workspace has turned off is shown but locked. */
export function ModuleToggles({
  value,
  products,
  onChange,
}: {
  value: QuizModules;
  products: ProductName[];
  onChange: (v: QuizModules) => void;
}) {
  return (
    <fieldset className="space-y-3 border-y border-border py-6">
      <legend className="text-sm font-semibold">What this quiz does after the result</legend>
      {(Object.keys(MODULE_INFO) as (keyof QuizModules)[]).map((key) => {
        const info = MODULE_INFO[key];
        const productOff = !products.includes(info.product);
        const comingSoon = key === "sponsors";
        return (
          <label key={key} className="flex min-h-11 items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-5 accent-primary"
              checked={value[key] && !productOff}
              disabled={productOff || comingSoon}
              onChange={(e) => onChange({ ...value, [key]: e.target.checked })}
            />
            <span>
              <b>{info.label}</b>
              <span className="block text-muted-foreground">{info.help}</span>
              {productOff && (
                <span className="block text-xs text-muted-foreground">
                  Turn on Kenly {info.product === "leads" ? "Leads" : "Skills"} in{" "}
                  <Link to="/app/settings" className="text-accent-text underline">
                    Settings
                  </Link>{" "}
                  to use this.
                </span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
