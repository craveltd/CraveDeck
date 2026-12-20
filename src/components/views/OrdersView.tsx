import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TriangleAlert, X, Check, ChevronRight, Eye, ShoppingBag, Truck, Bike, Filter, WifiOff } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import { Card } from "./ui";
import { ChoicePill } from "@/design-system/components/ChoicePill";
import { ngn, ORDER_META } from "./view-support";
import type { Order, OrderStatus } from "@/types";

function nextLabel(s: OrderStatus) {
  switch (s) {
    case "accepted":
      return "preparing";
    case "preparing":
      return "ready";
    case "ready":
      return "picked up";
    case "picked_up":
      return "delivered";
    default:
      return "next";
  }
}

function OrderCard({
  order,
  onAccept,
  onReject,
  onAdvance,
}: {
  order: Order;
  onAccept: (id: string, p: number) => void;
  onReject: (o: Order) => void;
  onAdvance: (id: string) => void;
}) {
  const [showDetails, setShowDetails] = useState(false);
  const meta = ORDER_META[order.status];
  const isNew = order.status === "new";

  return (
    <Card className={`overflow-hidden transition-shadow ${isNew ? "ring-2 ring-copper/30" : ""}`}>
      <div className="flex items-center justify-between border-b border-border-subtle p-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-copper/10 text-copper">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold">{order.ref}</span>
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${meta.cls}`}>{meta.label}</span>
              {order.type === "pickup" && (
                <span className="rounded-md bg-charcoal/5 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">Pickup</span>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {new Date(order.placedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} Â· {order.customerName}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="font-bold">{ngn(order.total)}</div>
          <div className="text-[11px] text-muted-foreground capitalize">{order.payment} payment</div>
        </div>
      </div>

      <div className="p-4">
        <div className="space-y-1.5">
          {order.items.map((i) => (
            <div key={i.id} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                <span className="font-semibold text-charcoal">{i.qty}Ã—</span> {i.productName}
              </span>
              <span className="font-medium">{ngn(i.unitPrice * i.qty)}</span>
            </div>
          ))}
          {order.note && (
            <div className="mt-1 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">ðŸ“ "{order.note}"</div>
          )}
        </div>

        {order.rider && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-sandLight p-2.5 text-sm">
            <Truck className="h-4 w-4 text-copper" />
            <span className="font-medium">{order.rider.name}</span>
            <span className="text-xs text-muted-foreground">({order.rider.provider})</span>
            {order.rider.etaMin !== null && (
              <span className="ml-auto flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <Bike className="h-3.5 w-3.5" /> {order.rider.etaMin} min
              </span>
            )}
          </div>
        )}

        <div className="mt-3 flex gap-2">
          {isNew ? (
            <>
              <button
                onClick={() => onAccept(order.id, order.prepTtlMin)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-copper py-2.5 text-sm font-semibold text-white hover:bg-copperDeep"
              >
                <Check className="h-4 w-4" /> Accept
              </button>
              <button
                onClick={() => onReject(order)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <X className="h-4 w-4" /> Decline
              </button>
            </>
          ) : order.status === "delivered" || order.status === "rejected" ? (
            <button onClick={() => setShowDetails((v) => !v)} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border py-2.5 text-sm font-medium hover:bg-surface-interactive">
              <Eye className="h-4 w-4" /> View details
            </button>
          ) : (
            <>
              <button
                onClick={() => onAdvance(order.id)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-charcoal py-2.5 text-sm font-semibold text-white hover:bg-charcoalSoft"
              >
                <ChevronRight className="h-4 w-4" /> {order.status === "ready" ? "Mark picked up" : "Mark " + nextLabel(order.status)}
              </button>
              <button onClick={() => setShowDetails((v) => !v)} className="rounded-xl border border-border px-3 text-muted-foreground hover:bg-surface-interactive">
                <Eye className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {(showDetails || order.status === "rejected") && (
          <div className="mt-3 rounded-xl bg-sandLight p-3 text-sm">
            <div className="grid grid-cols-2 gap-2 text-muted-foreground">
              <span>Subtotal</span>
              <span className="text-right font-medium text-charcoal">{ngn(order.subtotal)}</span>
              <span>Delivery fee</span>
              <span className="text-right font-medium text-charcoal">{ngn(order.deliveryFee)}</span>
              <span>Total</span>
              <span className="text-right font-bold text-copper">{ngn(order.total)}</span>
            </div>
            {order.rejectReason && (
              <div className="mt-2 rounded-lg bg-rose-50 p-2 text-xs text-rose-700">Reason: {order.rejectReason}</div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

export default function OrdersView() {
  const { orders, acceptOrder, rejectOrder, advanceOrder, connectivity } = useCraveStore();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [rejecting, setRejecting] = useState<Order | null>(null);
  const [reason, setReason] = useState("");

  const visible = useMemo(() => (filter === "all" ? orders : orders.filter((o) => o.status === filter)), [orders, filter]);

  const tabs: { key: OrderStatus | "all"; label: string }[] = [
    { key: "all", label: "All" },
    { key: "new", label: "New" },
    { key: "preparing", label: "Preparing" },
    { key: "ready", label: "Ready" },
    { key: "delivered", label: "Delivered" },
    { key: "rejected", label: "Rejected" },
  ];

  const counts = (key: OrderStatus | "all") => (key === "all" ? orders.length : orders.filter((o) => o.status === key).length);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">Accept, prepare and dispatch incoming orders.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-medium hover:bg-surface-interactive">
          <Filter className="h-4 w-4" /> Filter
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <ChoicePill
            key={t.key}
            selected={filter === t.key}
            onClick={() => setFilter(t.key)}
            meta={counts(t.key)}
          >
            {t.label}
          </ChoicePill>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {visible.map((o) => (
          <OrderCard key={o.id} order={o} onAccept={acceptOrder} onReject={() => setRejecting(o)} onAdvance={advanceOrder} />
        ))}
      </div>
      {visible.length === 0 && <Card className="p-10 text-center text-sm text-muted-foreground">No orders in this category.</Card>}

      <AnimatePresence>
        {rejecting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-charcoal/50 p-4"
            onClick={() => setRejecting(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
            >
              <div className="mb-3 flex items-center gap-2 text-rose-600">
                <TriangleAlert className="h-5 w-5" />
                <h3 className="font-semibold">Reject order {rejecting.ref}</h3>
              </div>
              <p className="mb-3 text-sm text-muted-foreground">Let the customer know why this order was declined.</p>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Kitchen at capacity, ingredient unavailable..."
                className="mb-3 w-full rounded-xl border border-border p-3 text-sm outline-none focus:border-copper"
                rows={3}
              />
              <div className="flex gap-2">
                <button onClick={() => setRejecting(null)} className="flex-1 rounded-xl border border-border py-2 text-sm font-medium hover:bg-surface-interactive">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    rejectOrder(rejecting.id, reason || "Declined by vendor");
                    setRejecting(null);
                    setReason("");
                  }}
                  className="flex-1 rounded-xl bg-rose-600 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  Reject order
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {connectivity === "offline" && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <WifiOff className="h-4 w-4" /> You're offline â€” new orders are paused. Check your connection.
        </div>
      )}
    </div>
  );
}
