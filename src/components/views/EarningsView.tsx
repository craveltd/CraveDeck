import { useState } from "react";
import { Zap, CircleCheckBig, TrendingUp, Percent, Wallet, Receipt, Landmark, Plus, BadgeCheck } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import { Card, StatCard } from "./ui";
import { ngn } from "./view-support";

export default function EarningsView() {
  const { earnings, settlements, bankAccounts, requestInstantPayout } = useCraveStore();
  const [payoutMsg, setPayoutMsg] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Earnings & Settlements</h1>
          <p className="mt-1 text-sm text-muted-foreground">Track revenue, fees and payouts to your bank.</p>
        </div>
        <button
          onClick={() => {
            requestInstantPayout();
            setPayoutMsg("Settlement requested â€” processing to your bank account.");
            setTimeout(() => setPayoutMsg(""), 4000);
          }}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Zap className="h-4 w-4" /> Request instant payout
        </button>
      </div>

      {payoutMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          <CircleCheckBig className="h-4 w-4" /> {payoutMsg}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Gross revenue" value={ngn(earnings.gross)} icon={TrendingUp} accent="text-copper" />
        <StatCard label="Crave commission" value={ngn(earnings.craveFees)} icon={Percent} accent="text-rose-500" sub="8% rate" />
        <StatCard label="Net earnings" value={ngn(earnings.net)} icon={Wallet} accent="text-emerald-600" />
        <StatCard label="Avg order value" value={ngn(earnings.avgOrderValue)} icon={Receipt} accent="text-blue-600" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold">Settlement history</h2>
          <div className="space-y-3">
            {settlements.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-xl border border-border-subtle p-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-surface-subtle text-copper">
                  <Landmark className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{s.reference}</span>
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${
                      s.status === "paid" ? "bg-emerald-100 text-emerald-700" : s.status === "processing" ? "bg-blue-100 text-blue-700" : s.status === "failed" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"
                    }`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {s.bankName} Â·Â·Â·Â·{s.accountLast4} Â· {s.method} Â· {s.payoutDate}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{ngn(s.amount)}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Bank accounts</h2>
          <div className="space-y-3">
            {bankAccounts.map((b, i) => (
              <div key={i} className="rounded-xl border border-border-subtle p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{b.bankName}</span>
                  {b.primary && <span className="rounded-full bg-copper/10 px-2 py-0.5 text-[11px] font-semibold text-copper">Primary</span>}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <BadgeCheck className={`h-3.5 w-3.5 ${b.verified ? "text-emerald-500" : "text-amber-500"}`} />
                  Â·Â·Â·Â·{b.accountNumber.slice(-4)} Â· {b.accountName}
                </div>
              </div>
            ))}
          </div>
          <button className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-charcoal/20 py-2.5 text-sm font-medium text-copper hover:bg-surface-interactive">
            <Plus className="h-4 w-4" /> Add bank account
          </button>
        </Card>
      </div>
    </div>
  );
}
