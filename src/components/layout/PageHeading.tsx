import type { ReactNode } from "react";

export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string | undefined;
  title: string;
  description?: string | undefined;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div className="min-w-0 max-w-2xl">
        {eyebrow && <p className="mb-3 font-mono text-xs uppercase text-accent-text">{eyebrow}</p>}
        <h1 className="break-words text-3xl font-semibold sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function DemoNotice({ children }: { children?: ReactNode }) {
  return (
    <div
      role="note"
      className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-l-2 border-primary bg-muted px-4 py-3 text-sm"
    >
      <span className="font-mono text-xs font-semibold text-accent-text">DEMO</span>
      <span className="text-muted-foreground">
        {children ??
          "Sample data. Changes apply to this preview only; no live records are updated."}
      </span>
    </div>
  );
}
