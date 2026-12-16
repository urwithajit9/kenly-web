import { useEffect, useState } from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { applyTheme, readTheme, THEMES, type Theme } from "@/lib/theme";

const ICONS = { dark: Moon, light: Sun, auto: Monitor } as const;
const LABELS = { dark: "Dark theme", light: "Light theme", auto: "Match system theme" } as const;

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => setTheme(readTheme()), []);

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className="flex rounded-lg border border-border p-0.5"
    >
      {THEMES.map((t) => {
        const Icon = ICONS[t];
        const active = theme === t;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={LABELS[t]}
            onClick={() => {
              setTheme(t);
              applyTheme(t);
            }}
            className={`tap focus-ring flex items-center justify-center rounded-md transition-colors ${
              active
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="size-4" aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
