import { RevealText } from "../../../design-system/motion/Motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Landmark,
  Loader2,
} from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthExperiencePanel from "../../auth/components/AuthExperiencePanel";
import type {
  PayoutAccountGateway,
  PayoutBank,
} from "../services/payoutGateway";
import { useVendorOnboardingDraft } from "../state/useVendorOnboardingDraft";

// The Review screen comes next. When it exists, point this at
// "/onboarding/review".
const NEXT_ROUTE = "/today";

type PayoutAccountPageProps = {
  gateway: PayoutAccountGateway;
};

type AccountCheck =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "verified"; accountName: string }
  | { status: "failed"; message: string };

export default function PayoutAccountPage({
  gateway,
}: PayoutAccountPageProps) {
  const navigate = useNavigate();

  const savedBankCode = useVendorOnboardingDraft(
    (state) => state.payoutBankCode
  );
  const savedBankName = useVendorOnboardingDraft(
    (state) => state.payoutBankName
  );
  const savedAccountNumber = useVendorOnboardingDraft(
    (state) => state.payoutAccountNumber
  );
  const savedAccountName = useVendorOnboardingDraft(
    (state) => state.payoutAccountName
  );
  const setPayoutAccount = useVendorOnboardingDraft(
    (state) => state.setPayoutAccount
  );

  const [banks, setBanks] = useState<PayoutBank[]>([]);
  const [banksFailed, setBanksFailed] = useState(false);

  const [bankCode, setBankCode] = useState(savedBankCode);
  const [accountNumber, setAccountNumber] = useState(
    savedAccountNumber
  );

  const [check, setCheck] = useState<AccountCheck>(
    savedAccountName
      ? { status: "verified", accountName: savedAccountName }
      : { status: "idle" }
  );

  useEffect(() => {
    let cancelled = false;

    gateway
      .listBanks()
      .then((list) => {
        if (!cancelled) setBanks(list);
      })
      .catch(() => {
        if (!cancelled) setBanksFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [gateway]);

  useEffect(() => {
    if (!bankCode || accountNumber.length !== 10) {
      setCheck({ status: "idle" });
      return;
    }

    if (
      savedAccountName &&
      bankCode === savedBankCode &&
      accountNumber === savedAccountNumber
    ) {
      setCheck({
        status: "verified",
        accountName: savedAccountName,
      });
      return;
    }

    let cancelled = false;
    setCheck({ status: "checking" });

    gateway
      .resolveAccount({ bankCode, accountNumber })
      .then(({ accountName }) => {
        if (!cancelled) {
          setCheck({ status: "verified", accountName });
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setCheck({
            status: "failed",
            message:
              reason instanceof Error && reason.message
                ? reason.message
                : "We couldn't confirm this account. Try again.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    gateway,
    bankCode,
    accountNumber,
    savedBankCode,
    savedAccountNumber,
    savedAccountName,
  ]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (check.status !== "verified") return;

    const bank = banks.find((item) => item.code === bankCode);

    setPayoutAccount({
      bankCode,
      bankName: bank?.name ?? savedBankName,
      accountNumber,
      accountName: check.accountName,
    });

    navigate(NEXT_ROUTE);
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
              onClick={() => navigate("/onboarding/hours")}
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
                  <Landmark className="h-5 w-5" />
                </div>

                <span className="mb-4 block w-fit rounded-full bg-surface-subtle px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Step 6</span>
                <RevealText as="h1" className="text-[42px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[50px]" text="Where we pay you." />

                <p className="crave-fade-late mt-4 max-w-sm text-[15px] leading-6 text-muted-foreground">
                  Add the bank account that receives your
                  Crave payouts. We confirm the account
                  name with your bank before you continue.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="crave-stagger space-y-5">
                <div>
                  <label
                    htmlFor="payout-bank"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Bank
                  </label>

                  <div className="relative">
                    <select
                      id="payout-bank"
                      value={bankCode}
                      onChange={(event) =>
                        setBankCode(event.target.value)
                      }
                      className="h-12 w-full appearance-none rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 pr-11 text-sm text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                    >
                      <option value="">
                        {banks.length === 0 && !banksFailed
                          ? "Loading banks..."
                          : "Choose your bank"}
                      </option>

                      {banks.map((bank) => (
                        <option key={bank.code} value={bank.code}>
                          {bank.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>

                  {banksFailed && (
                    <p
                      role="alert"
                      className="mt-2 text-xs text-destructive"
                    >
                      We couldn't load the bank list. Check your
                      connection and reopen this page.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="payout-account-number"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Account number
                  </label>

                  <input
                    id="payout-account-number"
                    value={accountNumber}
                    onChange={(event) =>
                      setAccountNumber(
                        event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10)
                      )
                    }
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="10-digit account number"
                    className="h-12 w-full rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 text-sm tabular-nums text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                  />
                </div>

                <div aria-live="polite" className="min-h-[44px]">
                  {check.status === "checking" && (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Confirming with your bank...
                    </p>
                  )}

                  {check.status === "verified" && (
                    <div className="crave-pop flex items-start gap-3 rounded-xl bg-surface-subtle px-4 py-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0" />

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Account name
                        </p>

                        <p className="text-sm font-semibold">
                          {check.accountName}
                        </p>
                      </div>
                    </div>
                  )}

                  {check.status === "failed" && (
                    <p
                      role="alert"
                      className="text-sm text-destructive"
                    >
                      {check.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={check.status !== "verified"}
                  className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-12px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 disabled:shadow-none disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </form>
            </div>
          </div>

          <footer className="flex items-center justify-between pb-1 text-[11px] text-muted-foreground">
            <span>Crave Deck</span>
            <span>Payout account</span>
          </footer>
        </section>

        <AuthExperiencePanel />
      </div>
    </main>
  );
}
