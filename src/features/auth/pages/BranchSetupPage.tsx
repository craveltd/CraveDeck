import { RevealText } from "../../../design-system/motion/Motion";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Search,
  Store,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useVendorOnboardingDraft } from "../../onboarding/state/useVendorOnboardingDraft";
import AuthExperiencePanel from "../components/AuthExperiencePanel";

export default function BranchSetupPage() {
  const navigate = useNavigate();

  const savedBranchName = useVendorOnboardingDraft(
    (state) => state.branchName
  );

  const savedBranchAddress = useVendorOnboardingDraft(
    (state) => state.branchAddress
  );

  const setBranchIdentity = useVendorOnboardingDraft(
    (state) => state.setBranchIdentity
  );

  const [branchName, setBranchName] =
    useState(savedBranchName);

  const [address, setAddress] =
    useState(savedBranchAddress);

  const [error, setError] = useState("");

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!branchName.trim()) {
      setError("Give this branch a name.");
      return;
    }

    if (!address.trim()) {
      setError("Add the branch address.");
      return;
    }

    setError("");

    setBranchIdentity({
      branchName: branchName.trim(),
      branchAddress: address.trim(),
    });

    navigate("/onboarding/pickup");
  }

  return (
    <main className="min-h-[100dvh] bg-background text-foreground">
      <div className="grid min-h-[100dvh] lg:grid-cols-[0.88fr_1.12fr]">
        <section className="relative flex min-h-[100dvh] flex-col border-r border-border bg-surface-interactive px-6 py-7 sm:px-10 lg:px-14 xl:px-20">
          <header className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-[-0.045em]">
                CRAVE
              </span>

              <span className="text-xs font-semibold text-muted-foreground">
                Deck
              </span>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate("/onboarding/restaurant")
              }
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </header>

          <div className="flex flex-1 items-center">
            <div className="w-full max-w-[504px] my-6 rounded-[28px] border border-border bg-card p-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.18)]">
              <div className="mb-8">
                <div className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-surface-subtle">
                  <MapPin className="h-5 w-5" />
                </div>

                <span className="mb-4 block w-fit rounded-full bg-surface-subtle px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Step 3</span>
                <RevealText as="h1" className="text-[42px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[50px]" text="Your first branch." />

                <p className="crave-fade-late mt-4 max-w-sm text-[15px] leading-6 text-muted-foreground">
                  Add the branch customers and your team
                  would recognize. We'll set the exact
                  rider pickup point next.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="crave-stagger space-y-5"
              >
                <div>
                  <label
                    htmlFor="branch-name"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Branch name
                  </label>

                  <div className="relative">
                    <Store className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      id="branch-name"
                      value={branchName}
                      onChange={(event) =>
                        setBranchName(
                          event.target.value
                        )
                      }
                      type="text"
                      placeholder="e.g. Elelenwo"
                      className="h-12 w-full rounded-xl border border-input bg-surface-subtle focus:bg-card pl-11 pr-4 text-sm text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="branch-address"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Branch address
                  </label>

                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                      id="branch-address"
                      value={address}
                      onChange={(event) =>
                        setAddress(
                          event.target.value
                        )
                      }
                      type="text"
                      placeholder="e.g. 50 Old Refinery Road, Elelenwo"
                      autoComplete="street-address"
                      className="h-12 w-full rounded-xl border border-input bg-surface-subtle focus:bg-card pl-11 pr-4 text-sm text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                    />
                  </div>

                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    The next step lets you place the rider
                    entrance precisely on the map.
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-sm text-destructive"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-12px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 disabled:shadow-none"
                >
                  Confirm pickup on map
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </form>
            </div>
          </div>

          <footer className="flex items-center justify-between pb-1 text-[11px] text-muted-foreground">
            <span>Crave Deck</span>
            <span>Branch setup</span>
          </footer>
        </section>

        <AuthExperiencePanel />
      </div>
    </main>
  );
}
