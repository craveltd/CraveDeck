import type { OrderStatus } from "@/types";

export const ngn = (amount: number) =>
  "\u20A6" + amount.toLocaleString("en-NG");

export const ORDER_META: Record<
  OrderStatus,
  {
    label: string;
    cls: string;
    dot: string;
  }
> = {
  new: {
    label: "New",
    cls: "bg-copper text-white",
    dot: "bg-copper",
  },
  accepted: {
    label: "Accepted",
    cls: "bg-blue-100 text-blue-700",
    dot: "bg-blue-500",
  },
  preparing: {
    label: "Preparing",
    cls: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  ready: {
    label: "Ready",
    cls: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500",
  },
  picked_up: {
    label: "Picked Up",
    cls: "bg-violet-100 text-violet-700",
    dot: "bg-violet-500",
  },
  delivered: {
    label: "Delivered",
    cls: "bg-charcoal/10 text-charcoal/60",
    dot: "bg-charcoal/40",
  },
  rejected: {
    label: "Rejected",
    cls: "bg-rose-100 text-rose-700",
    dot: "bg-rose-500",
  },
};
