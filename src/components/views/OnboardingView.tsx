import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Check, CircleCheckBig, Sparkles, BadgeCheck } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import type { BusinessType, BusinessStructure } from "@/types";
import { Card } from "./ui";

function ChoiceStep({ title, options, value, onPick }: { title: string; options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      <div className="grid gap-2">
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onPick(o.toLowerCase())}
            className={`flex items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-colors ${
              value === o.toLowerCase() ? "border-copper bg-copper/5 ring-1 ring-copper" : "border-border hover:bg-surface-interactive"
            }`}
          >
            {o}
            {value === o.toLowerCase() && <CircleCheckBig className="h-5 w-5 text-copper" />}
          </button>
        ))}
      </div>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-copper"
      />
    </label>
  );
}

export default function OnboardingView() {
  const { vendor, onboarding, setOnboarding, setOnboardingStep, uploadDoc, verifyBank, completeOnboarding } = useCraveStore();
  const step = onboarding.step;

  const steps = [
    { n: 1, label: "Business type" },
    { n: 2, label: "Structure" },
    { n: 3, label: "Workflow" },
    { n: 4, label: "Details" },
    { n: 5, label: "Documents" },
    { n: 6, label: "Bank account" },
    { n: 7, label: "Catalog seeds" },
  ];

  const isComplete = vendor.onboardingPercent === 100;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="text-center">
        <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-copper/10 text-copper">
          <Sparkles className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Set up your Crave store</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isComplete ? "You're all set! Your store is live on Crave." : `Complete onboarding to start receiving orders. Step ${step + 1} of 7.`}
        </p>
      </div>

      {isComplete ? (
        <Card className="p-8 text-center">
          <CircleCheckBig className="mx-auto mb-3 h-12 w-12 text-emerald-500" />
          <h2 className="text-xl font-bold">Onboarding complete 🎉</h2>
          <p className="mt-2 text-sm text-muted-foreground">Your store is verified and live. You can now manage orders, catalog and earnings.</p>
          <div className="mx-auto mt-4 flex max-w-xs items-center justify-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
            <BadgeCheck className="h-4 w-4" /> Fully verified · Live
          </div>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap justify-center gap-1.5">
            {steps.map((s) => (
              <button
                key={s.n}
                onClick={() => setOnboardingStep(s.n - 1)}
                className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold transition-colors ${
                  s.n === step + 1 ? "bg-copper text-white" : s.n < step + 1 ? "bg-emerald-500 text-white" : "bg-charcoal/10 text-muted-foreground"
                }`}
                title={s.label}
              >
                {s.n < step + 1 ? <Check className="h-4 w-4" /> : s.n}
              </button>
            ))}
          </div>

          <Card className="p-6">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25, ease: "easeOut" }}>
                {renderStep(step)}
              </motion.div>
            </AnimatePresence>
          </Card>

          <div className="flex justify-between">
            <button
              onClick={() => setOnboardingStep(Math.max(0, step - 1))}
              disabled={step === 0}
              className="flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-medium disabled:opacity-40 hover:bg-surface-interactive"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
            <button
              onClick={() => {
                if (step >= 6) {
                  completeOnboarding();
                } else {
                  setOnboardingStep(step + 1);
                }
              }}
              className="flex items-center gap-1.5 rounded-xl bg-copper px-6 py-2.5 text-sm font-semibold text-white hover:bg-copperDeep"
            >
              {step >= 6 ? "Finish setup" : "Continue"} <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );

  function renderStep(s: number) {
    switch (s) {
      case 0:
        return <ChoiceStep title="What kind of business are you?" options={["Restaurant", "Cloud kitchen", "Grocery", "Convenience store", "Retail"]} value={onboarding.businessType} onPick={(v) => setOnboarding({ businessType: v as BusinessType })} />;
      case 1:
        return <ChoiceStep title="Business structure" options={["Sole proprietorship", "Partnership", "Limited (Ltd)", "Registered company"]} value={onboarding.structure} onPick={(v) => setOnboarding({ structure: v as BusinessStructure })} />;
      case 2:
        return <ChoiceStep title="How do you fulfil orders?" options={["Kitchen-first (food)", "Shelf-first (grocery)", "Hybrid"]} value={onboarding.workflow} onPick={(v) => setOnboarding({ workflow: v })} />;
      case 3:
        return (
          <div>
            <h3 className="mb-4 text-lg font-semibold">Business details</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Business name" value={onboarding.businessName} onChange={(v) => setOnboarding({ businessName: v })} />
              <Field label="City" value={onboarding.city} onChange={(v) => setOnboarding({ city: v })} />
              <Field label="Address" value={onboarding.address} onChange={(v) => setOnboarding({ address: v })} />
              <Field label="Phone" value={onboarding.phone} onChange={(v) => setOnboarding({ phone: v })} />
            </div>
          </div>
        );
      case 4:
        return (
          <div>
            <h3 className="mb-4 text-lg font-semibold">Verification documents</h3>
            <p className="mb-4 text-sm text-muted-foreground">Upload valid documents to verify your business. This usually takes under 24 hours.</p>
            <div className="space-y-3">
              {onboarding.docs.map((d) => (
                <div key={d.key} className="flex items-center justify-between rounded-xl border border-border-subtle p-3">
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-surface-subtle text-copper">
                      <FileTextIcon />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{d.label}</div>
                      <div className="text-xs text-muted-foreground">{d.status === "verified" ? "Verified" : "Not uploaded yet"}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => uploadDoc(d.key)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${d.status === "verified" ? "bg-emerald-50 text-emerald-700" : "bg-copper text-white hover:bg-copperDeep"}`}
                  >
                    {d.status === "verified" ? <Check className="h-4 w-4" /> : "Upload"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case 5:
        return (
          <div>
            <h3 className="mb-4 text-lg font-semibold">Bank account for payouts</h3>
            <p className="mb-4 text-sm text-muted-foreground">We'll settle your earnings to this account.</p>
            <div className="space-y-3">
              <Field label="Bank" value={onboarding.bank.bankName} onChange={(v) => setOnboarding({ bank: { ...onboarding.bank, bankName: v } })} />
              <Field label="Account number" value={onboarding.bank.accountNumber} onChange={(v) => verifyBank(v)} />
              {onboarding.bank.verified && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
                  <BadgeCheck className="h-4 w-4" /> Account verified · {onboarding.bank.accountName}
                </div>
              )}
            </div>
          </div>
        );
      default:
        return (
          <div>
            <h3 className="mb-4 text-lg font-semibold">Seed your catalog</h3>
            <p className="mb-4 text-sm text-muted-foreground">We can pre-load your menu with popular items to get you started faster.</p>
            <div className="space-y-3">
              {onboarding.catalogHint.split(",").map((c) => (
                <div key={c} className="flex items-center justify-between rounded-xl border border-border-subtle p-3">
                  <span className="text-sm font-medium capitalize">{c.replace("_", " ")}</span>
                  <button className="rounded-lg bg-copper/10 px-3 py-1.5 text-sm font-semibold text-copper">Pre-populate</button>
                </div>
              ))}
            </div>
          </div>
        );
    }
  }
}

function FileTextIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}