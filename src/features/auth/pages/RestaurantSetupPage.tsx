import { RevealText } from "../../../design-system/motion/Motion";
import { ArrowLeft, ArrowRight, Store } from "lucide-react";
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthExperiencePanel from "../components/AuthExperiencePanel";
import { useVendorOnboardingDraft } from "../../onboarding/state/useVendorOnboardingDraft";

export default function RestaurantSetupPage() {
  const navigate = useNavigate();

  const savedRestaurantName = useVendorOnboardingDraft(
    (state) => state.restaurantName
  );
  const savedBusinessType = useVendorOnboardingDraft(
    (state) => state.businessType
  );
  const setRestaurant = useVendorOnboardingDraft(
    (state) => state.setRestaurant
  );

  const [restaurantName, setRestaurantName] =
    useState(savedRestaurantName);
  const [restaurantType, setRestaurantType] =
    useState(savedBusinessType);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!restaurantName.trim() || !restaurantType) {
      setError("Add your restaurant name and type.");
      return;
    }

    setError("");

    setRestaurant({
      restaurantName: restaurantName.trim(),
      businessType: restaurantType,
    });

    navigate("/onboarding/branch");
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
              onClick={() => navigate("/signup")}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </header>

          <div className="flex flex-1 items-center">
            <div className="w-full max-w-[484px] my-6 rounded-[28px] border border-border bg-card p-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.18)]">
              <div className="mb-8">
                <div className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-surface-subtle">
                  <Store className="h-5 w-5" />
                </div>

                <span className="mb-4 block w-fit rounded-full bg-surface-subtle px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Step 2</span>
                <RevealText as="h1" className="text-[42px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[50px]" text="Your restaurant." />

                <p className="crave-fade-late mt-4 text-[15px] text-muted-foreground">
                  What do customers know you as?
                </p>
              </div>

              <form onSubmit={handleSubmit} className="crave-stagger space-y-5">
                <div>
                  <label
                    htmlFor="restaurant-name"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Restaurant name
                  </label>

                  <input
                    id="restaurant-name"
                    value={restaurantName}
                    onChange={(event) =>
                      setRestaurantName(event.target.value)
                    }
                    type="text"
                    placeholder="e.g. Naija Flavour Kitchen"
                    autoComplete="organization"
                    className="h-12 w-full rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 text-sm text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="restaurant-type"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Business type
                  </label>

                  <select
                    id="restaurant-type"
                    value={restaurantType}
                    onChange={(event) =>
                      setRestaurantType(event.target.value)
                    }
                    className="h-12 w-full rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 text-sm text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                  >
                    <option value="">Choose one</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="fast-food">Fast food / QSR</option>
                    <option value="bakery">Bakery</option>
                    <option value="cafe">Cafe</option>
                    <option value="food-vendor">Independent food vendor</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-12px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 disabled:shadow-none"
                >
                  Continue to your first branch
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </form>
            </div>
          </div>

          <footer className="flex items-center justify-between pb-1 text-[11px] text-muted-foreground">
            <span>Crave Deck</span>
            <span>Restaurant</span>
          </footer>
        </section>

        <AuthExperiencePanel />
      </div>
    </main>
  );
}


