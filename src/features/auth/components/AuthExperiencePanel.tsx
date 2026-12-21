import { CountUp } from "../../../design-system/motion/Motion";
import {
  Check,
  MapPin,
  Timer,
  UtensilsCrossed,
} from "lucide-react";

export default function AuthExperiencePanel() {
  return (
    <section className="relative hidden min-h-[100dvh] overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col">
      <div className="absolute inset-0 opacity-[0.035]">
        <div className="absolute left-[18%] top-0 h-full w-px bg-current" />
        <div className="absolute left-[50%] top-0 h-full w-px bg-current" />
        <div className="absolute left-[82%] top-0 h-full w-px bg-current" />
      </div>

      <header className="relative flex items-start justify-between px-12 py-9 xl:px-16">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            Uyo Plaza
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </div>

          <div className="mt-1 flex items-center gap-1.5 text-xs text-primary-foreground/50">
            <MapPin className="h-3 w-3" />
            Oron Road, Uyo
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm font-medium">7:42 PM</div>
          <div className="mt-1 text-xs text-primary-foreground/45">
            Tuesday
          </div>
        </div>
      </header>

      <div className="relative flex flex-1 flex-col justify-center px-12 pb-12 xl:px-16">
        <div className="max-w-[650px] crave-stagger">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            <span className="text-sm font-medium text-primary-foreground/60">
              Dinner rush
            </span>
          </div>

          <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-[-0.045em] xl:text-5xl">
            The kitchen is moving.
          </h2>

          <div className="mt-10 grid grid-cols-3 border-y border-primary-foreground/15 py-6">
            <div>
              <div className="text-3xl font-semibold tracking-[-0.04em]"><CountUp value={9} /></div>
              <div className="mt-1 text-sm text-primary-foreground/50">
                preparing
              </div>
            </div>

            <div>
              <div className="text-3xl font-semibold tracking-[-0.04em]"><CountUp value={2} /></div>
              <div className="mt-1 text-sm text-primary-foreground/50">
                ready
              </div>
            </div>

            <div>
              <div className="text-3xl font-semibold tracking-[-0.04em]"><CountUp value={3} /></div>
              <div className="mt-1 text-sm text-primary-foreground/50">
                riders inbound
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-3">
            <article className="crave-slide-in rounded-2xl border border-primary-foreground/15 bg-primary-foreground/[0.04] p-5">
              <div className="flex items-start justify-between gap-6">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-primary-foreground/45">
                      CRV-4821
                    </span>

                    <span className="rounded-full border border-primary-foreground/15 px-2 py-0.5 text-[10px] font-semibold text-primary-foreground/60">
                      PREPARING
                    </span>
                  </div>

                  <h3 className="mt-3 text-[17px] font-semibold">
                    Jollof Rice × 2 · Grilled Chicken
                  </h3>

                  <p className="mt-1 text-sm text-primary-foreground/50">
                    Customer asked for the chicken spicy.
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <div className="text-sm font-semibold">₦12,400</div>

                  <div className="mt-2 flex items-center gap-1.5 text-xs text-primary-foreground/50">
                    <Timer className="h-3.5 w-3.5" />
                    about 6 min
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-primary-foreground/10 pt-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Rider arriving in about 5 min
                </div>

                <Check className="h-4 w-4 text-primary-foreground/40" />
              </div>
            </article>

            <div className="flex items-center justify-between px-1 pt-2 text-sm">
              <div className="flex items-center gap-2 text-primary-foreground/55">
                <UtensilsCrossed className="h-4 w-4" />
                Kitchen load
              </div>

              <div className="flex items-center gap-3">
                <div className="h-1.5 w-28 overflow-hidden rounded-full bg-primary-foreground/10">
                  <div className="crave-bar-fill h-full w-[78%] rounded-full bg-primary-foreground/70" />
                </div>

                <span className="font-semibold"><CountUp value={78} />%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="relative flex items-center justify-between border-t border-primary-foreground/10 px-12 py-5 text-xs text-primary-foreground/45 xl:px-16">
        <span>Run the restaurant.</span>
        <span>Crave keeps up around you.</span>
      </footer>
    </section>
  );
}
