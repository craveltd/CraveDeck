import { useState } from "react";
import { Star } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import { Card, HealthBar } from "./ui";

function BusyChart() {
  const data = [
    { h: "12pm", v: 18 },
    { h: "1pm", v: 24 },
    { h: "2pm", v: 19 },
    { h: "6pm", v: 26 },
    { h: "7pm", v: 31 },
    { h: "8pm", v: 28 },
    { h: "9pm", v: 20 },
  ];
  const max = Math.max(...data.map((d) => d.v));
  return (
    <div className="flex h-20 items-end gap-1.5">
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div className="w-full rounded-sm bg-gradient-to-t from-copperDeep to-copperLight" style={{ height: `${(d.v / max) * 100}%` }} />
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsView() {
  const { reviews, replyToReview } = useCraveStore();
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">Performance insights and customer feedback.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-2xl bg-amber-50 text-amber-500">
              <Star className="h-8 w-8 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <div className="text-3xl font-bold">{avg.toFixed(1)}</div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < Math.round(avg) ? "fill-amber-400 text-amber-400" : "text-charcoal/20"}`} />
                ))}
              </div>
              <div className="text-xs text-muted-foreground">{reviews.length} reviews</div>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Busy hours — orders</h2>
          <BusyChart />
        </Card>
        <Card className="p-5">
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Top categories</h2>
          <div className="space-y-2">
            <HealthBar label="Mains" value="42%" pct={42} variant="chart-1" />
            <HealthBar label="Grills & Suya" value="28%" pct={28} variant="chart-2" />
            <HealthBar label="Soups & Swallow" value="18%" pct={18} variant="chart-3" />
            <HealthBar label="Drinks" value="12%" pct={12} variant="chart-4" />
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="mb-4 font-semibold">Customer reviews</h2>
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-border-subtle p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded-full bg-surface-subtle text-sm font-bold text-copper">
                    {r.customer.split(" ").map((w) => w[0]).join("")}
                  </div>
                  <div>
                    <div className="font-semibold">{r.customer}</div>
                    <div className="text-xs text-muted-foreground">{r.date}</div>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-charcoal/20"}`} />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
              {r.reply && (
                <div className="mt-2 rounded-lg bg-copper/5 p-2.5 text-xs">
                  <span className="font-semibold text-copper">Your reply:</span> {r.reply}
                </div>
              )}
              {!r.reply && (
                <div className="mt-2">
                  {replyingTo === r.id ? (
                    <div className="flex gap-2">
                      <input
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your reply..."
                        className="flex-1 rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-copper"
                      />
                      <button
                        onClick={() => {
                          if (replyText.trim()) {
                            replyToReview(r.id, replyText.trim());
                            setReplyText("");
                            setReplyingTo(null);
                          }
                        }}
                        className="rounded-lg bg-copper px-4 text-sm font-semibold text-white hover:bg-copperDeep"
                      >
                        Reply
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setReplyingTo(r.id)} className="text-sm font-medium text-copper">
                      Reply to review →
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}