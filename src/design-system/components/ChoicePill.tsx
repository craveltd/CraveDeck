import type { ReactNode } from "react";

type ChoicePillProps = {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  meta?: ReactNode;
  className?: string;
};

export function ChoicePill({
  selected,
  onClick,
  children,
  meta,
  className = "",
}: ChoicePillProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
        selected
          ? "bg-primary text-primary-foreground"
          : "border border-border bg-card text-card-foreground hover:bg-surface-interactive"
      } ${className}`}
    >
      <span>{children}</span>

      {meta !== undefined && (
        <span
          className={`text-[11px] ${
            selected
              ? "text-primary-foreground/65"
              : "text-muted-foreground"
          }`}
        >
          {meta}
        </span>
      )}
    </button>
  );
}