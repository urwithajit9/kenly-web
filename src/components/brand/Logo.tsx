import { Link } from "@tanstack/react-router";

export function Logo() {
  return (
    <Link
      to="/"
      aria-label="Kenly home"
      className="tap focus-ring inline-flex items-center gap-2 rounded-md"
    >
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-md bg-primary font-mono text-sm font-bold text-primary-foreground"
      >
        ✓
      </span>
      <span className="font-semibold tracking-tight text-foreground">
        ken<span className="text-accent-text">ly</span>
      </span>
    </Link>
  );
}
