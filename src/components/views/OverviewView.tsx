import { motion } from "framer-motion";
import { TrendingUp, Wallet, Star, ShoppingBag, Ellipsis, ArrowUpRight, MapPin, Clock3, Gauge } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import { Card, StatCard, HealthBar } from "./ui";
import { ngn, ORDER_META } from "./view-support";
import type { ViewKey } from "./MainWorkspace";

function RevenueChart() {
  const data = [
    { d: "Mon", v: 148 },
    { d: "Tue", v: 132 },
    { d: "Wed", v: 161 },
    { d: "Thu", v: 154 },
    { d: "Fri", v: 198 },
    { d: "Sat", v: 226 },
    { d: "Sun", v: 275 },
  ];
  const max = Math.max(...data.map((d) => d.v));
  return (
    <div className="flex h-44 items-end gap-2.5">
      {data.map((d) => (
        <div key={d.d} className="group flex flex-1 flex-col items-center gap-1.5">
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${(d.v / max) * 100}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-full rounded-t-md bg-gradient-to-t from-copperDeep to-copperLight group-hover:from-copper group-hover:to-copperLight"
            style={{ minHeight: 8 }}
          />
          <span className="text-[11px] text-muted-foreground">{d.d}</span>
        </div>
      ))}
    </div>
  );
}

export default function OverviewView({ onNavigate }: { onNavigate: (v: ViewKey) => void }) {
  const { orders, products, earnings, reviews, branches, activeBranchId, setStoreStatus } = useCraveStore();
  const activeBranch = branches.find((b) => b.id === activeBranchId)!;
  const activeOrders = orders.filter((o) => ["accepted", "preparing", "ready", "picked_up"].includes(o.status));
  const newOrders = orders.filter((o) => o.status === "new");
  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const availableProducts = products.filter((p) => p.available).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Good afternoon, Adaeze ðŸ‘‹</h1>
          <p className="mt-1 text-sm text-muted-foreground">Here's how Naija Flavour Kitchen is performing today.</p>
        </div>
        <button
          onClick={() => onNavigate("earnings")}
          className="flex items-center gap-2 rounded-xl bg-charcoal px-4 py-2.5 text-sm font-semibold text-white hover:bg-charcoalSoft"
        >
          <Wallet className="h-4 w-4 text-copperLight" /> View earnings
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Today's revenue" value={ngn(earnings.gross)} trend={12.4} icon={TrendingUp} accent="text-copper" sub="vs yesterday" />
        <StatCard label="Net balance" value={ngn(earnings.availableBalance)} icon={Wallet} accent="text-emerald-600" sub="Available now" />
        <StatCard label="Active orders" value={String(activeOrders.length)} icon={ShoppingBag} accent="text-blue-600" sub={`${newOrders.length} new waiting`} />
        <StatCard label="Avg rating" value={avgRating.toFixed(1)} icon={Star} accent="text-amber-500" sub={`${reviews.length} reviews`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Weekly revenue</h2>
              <p className="text-xs text-muted-foreground">Last 7 days across all branches</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                <ArrowUpRight className="h-3.5 w-3.5" /> 18.2%
              </span>
              <button className="rounded-lg border border-border p-1.5 text-muted-foreground hover:bg-surface-interactive">
                <Ellipsis className="h-4 w-4" />
              </button>
            </div>
          </div>
          <RevenueChart />
        </Card>

        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Live orders</h2>
            <span className="rounded-full bg-copper/10 px-2 py-0.5 text-xs font-bold text-copper">{activeOrders.length} active</span>
          </div>
          <div className="space-y-3">
            {activeOrders.slice(0, 4).map((o) => (
              <div key={o.id} className="flex items-center gap-3 rounded-xl border border-border-subtle bg-sandLight p-3">
                <span className={`h-2 w-2 shrink-0 rounded-full ${ORDER_META[o.status].dot}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{o.ref}</span>
                    <span className="text-xs text-muted-foreground">{ngn(o.total)}</span>
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {o.items.map((i) => `${i.productName} x${i.qty}`).join(", ")}
                  </div>
                </div>
                <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${ORDER_META[o.status].cls}`}>
                  {ORDER_META[o.status].label}
                </span>
              </div>
            ))}
            {activeOrders.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No active orders right now.</p>}
          </div>
          <button
            onClick={() => onNavigate("orders")}
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border py-2 text-sm font-medium text-copper hover:bg-surface-interactive"
          >
            Open orders <ChevronRightIcon />
          </button>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Catalog health</h2>
          <div className="space-y-3">
            <HealthBar label="Available products" value={`${availableProducts}/${products.length}`} pct={(availableProducts / products.length) * 100} variant="success" />
            <HealthBar label="Low stock (< 20)" value="3" pct={20} variant="warning" />
            <HealthBar label="Out of stock" value="1" pct={10} variant="danger" />
          </div>
          <button onClick={() => onNavigate("catalog")} className="mt-4 text-sm font-medium text-copper">
            Manage catalog â†’
          </button>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Store status</h2>
            <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${activeBranch.status === "open" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              <span className={`h-2 w-2 rounded-full ${activeBranch.status === "open" ? "bg-emerald-500" : "bg-amber-500"}`} />
              {activeBranch.status === "open" ? "Open for orders" : "Paused"}
            </span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4 text-copper" /> {activeBranch.name} Â· {activeBranch.city}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock3 className="h-4 w-4 text-copper" /> Avg prep time: {activeBranch.prepTimeMin} min
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Gauge className="h-4 w-4 text-copper" /> Capacity: {activeBranch.activeOrdersCount}/{activeBranch.capacity} active
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={() => setStoreStatus(activeBranch.status === "open" ? "paused" : "open")}
              className="rounded-xl bg-charcoal py-2 text-sm font-semibold text-white hover:bg-charcoalSoft"
            >
              {activeBranch.status === "open" ? "Pause" : "Open"}
            </button>
            <button onClick={() => onNavigate("availability")} className="rounded-xl border border-border py-2 text-sm font-medium hover:bg-surface-interactive">
              Manage
            </button>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Recent reviews</h2>
          <div className="space-y-3">
            {reviews.slice(0, 3).map((r) => (
              <div key={r.id} className="rounded-xl border border-border-subtle bg-sandLight p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{r.customer}</span>
                  <span className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-charcoal/20"}`} />
                    ))}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.comment}</p>
              </div>
            ))}
          </div>
          <button onClick={() => onNavigate("analytics")} className="mt-4 text-sm font-medium text-copper">
            View all reviews â†’
          </button>
        </Card>
      </div>
    </div>
  );
}

function ChevronRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
