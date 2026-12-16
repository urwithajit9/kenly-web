export type Theme = "dark" | "light" | "auto";
export const THEMES: Theme[] = ["dark", "light", "auto"];
const KEY = "kn-theme";

/** Reads the saved theme (localStorage only — no cookies). Dark is the default. */
export function readTheme(): Theme {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "auto" || v === "dark" ? v : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable */
  }
}

/** Inline script run before paint to avoid a theme flash. */
export const themeBootScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="auto"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
