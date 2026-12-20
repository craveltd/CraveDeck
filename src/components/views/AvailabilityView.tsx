import { Circle, MapPin, Gauge, Minus, Plus } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import { Card } from "./ui";
import type { StoreStatus } from "@/types";

export default function AvailabilityView() {
  const { branches, activeBranchId, setStoreStatus, setPrepTime, bumpPrepTime } = useCraveStore();
  const active = branches.find((b) => b.id === activeBranchId)!;

  const statuses: { key: StoreStatus; label: string; desc: string }[] = [
    { key: "open", label: "Open", desc: "Accepting all orders" },
    { key: "capacity", label: "At capacity", desc: "Slowing new orders" },
    { key: "paused", label: "Paused", desc: "Holding new orders" },
    { key: "closed", label: "Closed", desc: "No orders accepted" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Availability</h1>
        <p className="mt-1 text-sm text-muted-foreground">Control when and how your store accepts orders.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Store status</h2>
              <p className="text-xs text-muted-foreground">{active.name} · {active.city}</p>
            </div>
            <span className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600">
              <Circle className="h-3 w-3 fill-emerald-500 text-emerald-500" /> Live
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {statuses.map((s) => (
              <button
                key={s.key}
                onClick={() => setStoreStatus(s.key)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  active.status === s.key ? "border-copper bg-copper/5 ring-1 ring-copper" : "border-border hover:bg-surface-interactive"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${s.key === "open" ? "bg-emerald-500" : s.key === "capacity" ? "bg-orange-500" : s.key === "paused" ? "bg-amber-500" : "bg-rose-500"}`} />
                  <span className="font-semibold">{s.label}</span>
                </div>
                <span className="mt-1 block text-xs text-muted-foreground">{s.desc}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-1 font-semibold">Preparation time</h2>
          <p className="mb-4 text-xs text-muted-foreground">Target average time from order to ready for dispatch.</p>
          <div className="flex items-center gap-4">
            <button onClick={() => bumpPrepTime(-5)} className="grid h-11 w-11 place-items-center rounded-xl border border-border text-lg hover:bg-surface-interactive">
              <Minus className="h-4 w-4" />
            </button>
            <div className="flex-1 text-center">
              <div className="text-4xl font-bold text-copper">{active.prepTimeMin}</div>
              <div className="text-xs text-muted-foreground">minutes</div>
            </div>
            <button onClick={() => bumpPrepTime(5)} className="grid h-11 w-11 place-items-center rounded-xl border border-border text-lg hover:bg-surface-interactive">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <input
            type="range"
            min={5}
            max={60}
            step={5}
            value={active.prepTimeMin}
            onChange={(e) => setPrepTime(Number(e.target.value))}
            className="mt-4 w-full accent-copper"
          />
          <p className="mt-2 text-center text-xs text-muted-foreground">Longer prep = more accurate delivery ETAs but fewer orders.</p>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {branches.map((b) => (
          <Card key={b.id} className={`p-4 ${b.id === activeBranchId ? "ring-1 ring-copper" : ""}`}>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold">{b.name}</span>
              <span className={`flex items-center gap-1.5 text-xs font-semibold ${b.status === "open" ? "text-emerald-600" : "text-amber-600"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${b.status === "open" ? "bg-emerald-500" : "bg-amber-500"}`} />
                {b.status === "open" ? "Open" : "Paused"}
              </span>
            </div>
            <div className="space-y-1 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {b.address}</div>
              <div className="flex items-center gap-1.5"><Gauge className="h-3.5 w-3.5" /> {b.activeOrdersCount}/{b.capacity} active</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}