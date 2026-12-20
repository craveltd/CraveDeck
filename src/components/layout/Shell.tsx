import { useState } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  CircleDollarSign,
  Bell,
  Search,
  ChevronDown,
  Wifi,
  WifiOff,
  RefreshCw,
  Volume2,
  VolumeX,
  Menu,
  Star,
  ClipboardList,
  UtensilsCrossed,
  Store,
  Users,
  LogOut,
  X,
  Truck,
  BadgeCheck,
  Plus,
} from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import type { Connectivity, StoreStatus } from "@/types";

export type ViewKey = "overview" | "orders" | "catalog" | "availability" | "onboarding" | "earnings" | "analytics" | "team";

const NAV: { key: ViewKey; label: string; icon: React.ElementType }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "orders", label: "Orders", icon: ShoppingBag },
  { key: "catalog", label: "Catalog", icon: ClipboardList },
  { key: "availability", label: "Availability", icon: Store },
  { key: "onboarding", label: "Onboarding", icon: UtensilsCrossed },
  { key: "earnings", label: "Earnings", icon: CircleDollarSign },
  { key: "analytics", label: "Analytics", icon: Star },
  { key: "team", label: "Team & Settings", icon: Users },
];

const STATUS_STYLES: Record<StoreStatus, { label: string; dot: string; text: string; bg: string }> = {
  open: { label: "Open", dot: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  paused: { label: "Paused", dot: "bg-amber-500", text: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  closed: { label: "Closed", dot: "bg-rose-500", text: "text-rose-700", bg: "bg-rose-50 border-rose-200" },
  capacity: { label: "At Capacity", dot: "bg-orange-500", text: "text-orange-700", bg: "bg-orange-50 border-orange-200" },
};

const CONN_META: Record<Connectivity, { label: string; icon: React.ElementType; cls: string }> = {
  online: { label: "Online", icon: Wifi, cls: "text-emerald-600" },
  reconnecting: { label: "Reconnecting", icon: RefreshCw, cls: "text-amber-600" },
  offline: { label: "Offline", icon: WifiOff, cls: "text-rose-600" },
};

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-copper text-white shadow-sm">
        <Truck className="h-5 w-5" strokeWidth={2.2} />
      </div>
      <div className="leading-tight">
        <div className="text-[17px] font-bold tracking-tight text-foreground">Crave</div>
        <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Vendor OS</div>
      </div>
    </div>
  );
}

export default function Shell({
  view,
  onNavigate,
  children,
}: {
  view: ViewKey;
  onNavigate: (v: ViewKey) => void;
  children: React.ReactNode;
}) {
  const {
    vendor,
    branches,
    activeBranchId,
    switchBranch,
    connectivity,
    setConnectivity,
    soundOn,
    toggleSound,
    setStoreStatus,
    activeNewOrders,
    notifications,
    markAllNotificationsRead,
    signOut,
  } = useCraveStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [connOpen, setConnOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const activeBranch = branches.find((b) => b.id === activeBranchId) ?? branches[0];
  const ConnIcon = CONN_META[connectivity].icon;
  const unread = notifications.filter((n) => !n.read).length;
  const newOrderCount = activeNewOrders ?? 0;

  return (
    <div className="flex min-h-[100dvh] bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform lg:sticky lg:top-0 lg:h-[100dvh] lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-copper text-white">
              <Truck className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div className="leading-tight">
              <div className="text-[17px] font-bold tracking-tight">Crave</div>
              <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/50">Vendor OS</div>
            </div>
          </div>
          <button className="rounded-lg p-1.5 text-sidebar-foreground/70 hover:bg-sidebar-accent lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mx-4 mb-3 rounded-xl border border-sidebar-border bg-sidebar-accent p-3">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-copper/20 text-copperLight">
              <Store className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{vendor.businessName}</div>
              <div className="flex items-center gap-1 text-[11px] text-sidebar-foreground/50">
                <BadgeCheck className="h-3 w-3 text-emerald-400" /> {vendor.tier} tier
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = view === item.key;
            return (
              <button
                key={item.key}
                onClick={() => {
                  onNavigate(item.key);
                  setSidebarOpen(false);
                }}
                className={`group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active ? "bg-copper text-white shadow-sm" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.8} />
                <span>{item.label}</span>
                {item.key === "orders" && newOrderCount > 0 && (
                  <span className="ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-sidebar-primary px-1 text-[11px] font-bold text-sidebar-primary-foreground">
                    {newOrderCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-copper text-sm font-bold">
              {vendor.ownerName.split(" ").map((n) => n[0]).join("")}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold">{vendor.ownerName}</div>
              <div className="truncate text-[11px] text-sidebar-foreground/50">{vendor.email}</div>
            </div>
            <button
              onClick={signOut}
              className="rounded-lg p-2 text-sidebar-foreground/50 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-overlay lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-foreground hover:bg-surface-interactive lg:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-2 rounded-lg border border-border bg-surface-subtle px-3 py-2 text-sm text-muted-foreground sm:flex">
            <Search className="h-4 w-4" />
            <span className="text-muted-foreground/70">Search orders, products, customers...</span>
            <kbd className="ml-2 rounded border border-border bg-card px-1.5 text-[10px] font-medium text-muted-foreground">⌘K</kbd>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Branch switcher */}
            <div className="relative">
              <button
                onClick={() => setStatusOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-surface-interactive"
              >
                <Store className="h-4 w-4 text-copper" />
                <span className="hidden sm:inline">{activeBranch.name}</span>
                <span className="hidden text-muted-foreground sm:inline">/</span>
                <span className="hidden text-muted-foreground md:inline">{activeBranch.city}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
              {statusOpen && (
                <div className="absolute right-0 top-full z-30 mt-2 w-64 rounded-xl border border-border bg-popover text-popover-foreground p-2 shadow-xl">
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Switch branch</div>
                  {branches.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        switchBranch(b.id);
                        setStatusOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-surface-interactive"
                    >
                      <span className="font-medium">{b.name}</span>
                      <span className={`flex items-center gap-1.5 text-[11px] ${STATUS_STYLES[b.status].text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLES[b.status].dot}`} />
                        {STATUS_STYLES[b.status].label}
                      </span>
                    </button>
                  ))}
                  <div className="mt-1 border-t border-border pt-1">
                    <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-copper hover:bg-surface-interactive">
                      <Plus className="h-4 w-4" /> Add branch
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Store status */}
            <div className="relative">
              <button
                onClick={() => setStatusOpen((v) => !v)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${STATUS_STYLES[activeBranch.status].bg} ${STATUS_STYLES[activeBranch.status].text}`}
              >
                <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[activeBranch.status].dot}`} />
                {STATUS_STYLES[activeBranch.status].label}
              </button>
              {statusOpen && (
                <div className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-border bg-popover text-popover-foreground p-2 shadow-xl">
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Set store status</div>
                  {(Object.keys(STATUS_STYLES) as StoreStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setStoreStatus(s);
                        setStatusOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm ${
                        activeBranch.status === s ? "bg-surface-interactive font-semibold" : "hover:bg-surface-interactive"
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${STATUS_STYLES[s].dot}`} />
                      {STATUS_STYLES[s].label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Connectivity */}
            <div className="relative">
              <button
                onClick={() => setConnOpen((v) => !v)}
                className={`flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-surface-interactive ${CONN_META[connectivity].cls}`}
              >
                <ConnIcon className="h-4 w-4" />
                <span className="hidden md:inline">{CONN_META[connectivity].label}</span>
              </button>
              {connOpen && (
                <div className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border border-border bg-popover text-popover-foreground p-2 shadow-xl">
                  <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Simulate connectivity</div>
                  {(Object.keys(CONN_META) as Connectivity[]).map((c) => {
                    const C = CONN_META[c].icon;
                    return (
                      <button
                        key={c}
                        onClick={() => {
                          setConnectivity(c);
                          setConnOpen(false);
                        }}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm ${
                          connectivity === c ? "bg-surface-interactive font-semibold" : "hover:bg-surface-interactive"
                        }`}
                      >
                        <C className={`h-4 w-4 ${CONN_META[c].cls}`} />
                        {CONN_META[c].label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sound */}
            <button
              onClick={toggleSound}
              className="rounded-lg border border-border p-2 text-foreground hover:bg-surface-interactive"
              title={soundOn ? "Mute alerts" : "Unmute alerts"}
            >
              {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  if (!notifOpen) markAllNotificationsRead();
                }}
                className="relative rounded-lg border border-border p-2 text-foreground hover:bg-surface-interactive"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-copper px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full z-30 mt-2 w-80 rounded-xl border border-border bg-popover text-popover-foreground p-2 shadow-xl">
                  <div className="flex items-center justify-between px-2 py-1.5">
                    <span className="text-sm font-semibold">Notifications</span>
                    <button onClick={markAllNotificationsRead} className="text-[11px] font-medium text-copper">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.slice(0, 6).map((n) => (
                      <div key={n.id} className="flex gap-2.5 rounded-lg px-2 py-2 hover:bg-surface-interactive">
                        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-muted-foreground/25" : "bg-copper"}`} />
                        <div className="min-w-0">
                          <div className="text-sm font-medium">{n.title}</div>
                          <div className="truncate text-xs text-muted-foreground">{n.body}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}