import { RevealText } from "../../../design-system/motion/Motion";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthExperiencePanel from "../components/AuthExperiencePanel";

export default function LoginPage() {
  const navigate = useNavigate();

  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!identity.trim() || !password.trim()) {
      setError("Enter your email or phone and password.");
      return;
    }

    setError("");
    navigate("/");
  }

  return (
    <main className="min-h-[100dvh] bg-background text-foreground">
      <div className="grid min-h-[100dvh] lg:grid-cols-[0.88fr_1.12fr]">
        <section className="relative flex min-h-[100dvh] flex-col border-r border-border bg-surface-interactive px-6 py-7 sm:px-10 lg:px-14 xl:px-20">
          <header className="flex items-center">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-[-0.045em]">
                CRAVE
              </span>

              <span className="text-xs font-semibold text-muted-foreground">
                Deck
              </span>
            </div>
          </header>

          <div className="flex flex-1 items-center">
            <div className="w-full max-w-[484px] my-6 rounded-[28px] border border-border bg-card p-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.18)]">
              <div className="mb-9">
                <p className="mb-3 text-sm font-medium text-muted-foreground">
                  Welcome back
                </p>

                <RevealText as="h1" className="max-w-sm text-[42px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[50px]" text="Your restaurant is waiting." />

                <p className="crave-fade-late mt-4 max-w-[350px] text-[15px] leading-6 text-muted-foreground">
                  See what needs attention, what is moving, and what can wait.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="crave-stagger space-y-5">
                <div>
                  <label
                    htmlFor="identity"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Email or phone
                  </label>

                  <input
                    id="identity"
                    value={identity}
                    onChange={(event) => setIdentity(event.target.value)}
                    name="identity"
                    type="text"
                    autoComplete="username"
                    placeholder="you@restaurant.com"
                    className="h-12 w-full rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 text-sm text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="h-12 w-full rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 pr-12 text-sm text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground transition hover:bg-surface-interactive hover:text-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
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
                  Enter Crave Deck
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </form>

              <div className="mt-7 border-t border-border-subtle pt-6">
                <p className="text-sm text-muted-foreground">
                  Opening a restaurant on Crave?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/signup")}
                    className="font-semibold text-foreground underline decoration-border underline-offset-4 transition hover:opacity-70"
                  >
                    Create your business
                  </button>
                </p>
              </div>
            </div>
          </div>

          <footer className="flex items-center justify-between pb-1 text-[11px] text-muted-foreground">
            <span>Crave Deck</span>
            <span>Vendor workspace</span>
          </footer>
        </section>

        <AuthExperiencePanel />
      </div>
    </main>
  );
}

