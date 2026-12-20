import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-border bg-card text-card-foreground ${className}`}>{children}</div>;
}

export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  trend,
  accent = "text-primary",
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  trend?: number;
  accent?: string;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl bg-surface-subtle ${accent}`}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight">{value}</div>
      <div className="mt-1 flex items-center gap-1.5 text-xs">
        {trend !== undefined && (
          <span className={`flex items-center gap-0.5 font-semibold ${trend >= 0 ? "text-success" : "text-danger"}`}>
            {trend >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(trend)}%
          </span>
        )}
        {sub && <span className="text-muted-foreground">{sub}</span>}
      </div>
    </Card>
  );
}

type HealthBarVariant =
  | "success"
  | "warning"
  | "danger"
  | "chart-1"
  | "chart-2"
  | "chart-3"
  | "chart-4";

const HEALTH_BAR_STYLES: Record<HealthBarVariant, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  "chart-1": "bg-chart-1",
  "chart-2": "bg-chart-2",
  "chart-3": "bg-chart-3",
  "chart-4": "bg-chart-4",
};

export function HealthBar({
  label,
  value,
  pct,
  variant,
}: {
  label: string;
  value: string;
  pct: number;
  variant: HealthBarVariant;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-charcoal/10">
        <div className={`h-full rounded-full ${HEALTH_BAR_STYLES[variant]}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}