import type {
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type DetailTone =
  | "quiet"
  | "selected"
  | "strong";

type DetailPlateProps = {
  children: ReactNode;
  tone?: DetailTone;
  inline?: boolean;
  className?: string;
};

const plateToneClasses: Record<
  DetailTone,
  string
> = {
  quiet:
    "border-detail bg-detail-surface",
  selected:
    "border-detail-strong bg-detail-surface-selected shadow-[inset_0_1px_0_var(--detail-highlight)]",
  strong:
    "border-detail-strong bg-detail-surface-strong shadow-[inset_0_1px_0_var(--detail-highlight)]",
};

export function DetailPlate({
  children,
  tone = "quiet",
  inline = false,
  className = "",
}: DetailPlateProps) {
  const classes = [
    inline
      ? "inline-flex items-center"
      : "flex",
    "border rounded-[10px]",
    plateToneClasses[tone],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (inline) {
    return (
      <span className={classes}>
        {children}
      </span>
    );
  }

  return (
    <div className={classes}>
      {children}
    </div>
  );
}

type DetailActionProps =
  ButtonHTMLAttributes<HTMLButtonElement> & {
    selected?: boolean;
    children: ReactNode;
  };

export function DetailAction({
  selected = false,
  children,
  className = "",
  type = "button",
  ...props
}: DetailActionProps) {
  const classes = [
    "inline-flex items-center justify-center gap-1.5 rounded-[10px] border px-3 py-2 text-xs font-semibold",
    "transition-[background-color,border-color,color,transform] duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/20",
    "disabled:cursor-not-allowed disabled:opacity-35",
    selected
      ? "border-detail-strong bg-detail-surface-selected text-foreground shadow-[inset_0_1px_0_var(--detail-highlight)]"
      : "border-detail bg-detail-surface text-foreground hover:border-detail-strong hover:bg-detail-surface-hover active:translate-y-px",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      {...props}
      type={type}
      aria-pressed={
        props["aria-pressed"] ??
        (selected ? true : undefined)
      }
      className={classes}
    >
      {children}
    </button>
  );
}
