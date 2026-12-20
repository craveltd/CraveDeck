import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

type ThemeOption = "system" | "light" | "dark";

const OPTIONS: {
  value: ThemeOption;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    value: "system",
    label: "System",
    description: "Match your device appearance",
    icon: Monitor,
  },
  {
    value: "light",
    label: "Light",
    description: "Always use light appearance",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    description: "Always use dark appearance",
    icon: Moon,
  },
];

export function AppearanceSetting() {
  const { theme, setTheme } = useTheme();
  const activeTheme: ThemeOption =
    theme === "light" || theme === "dark" ? theme : "system";

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 dark:border-white/10 dark:bg-charcoal">
      <div className="mb-4">
        <h3 className="font-semibold text-charcoal dark:text-white">
          Appearance
        </h3>
        <p className="mt-1 text-sm text-taupeDeep dark:text-white/55">
          Choose how Crave Deck looks on this device.
        </p>
      </div>

      <div
        className="grid gap-2 sm:grid-cols-3"
        role="radiogroup"
        aria-label="Appearance"
      >
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = activeTheme === option.value;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(option.value)}
              className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                active
                  ? "border-charcoal bg-charcoal text-white dark:border-white dark:bg-white dark:text-charcoal"
                  : "border-charcoal/10 text-charcoal hover:bg-charcoal/5 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
              }`}
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  active
                    ? "text-current"
                    : "text-taupeDeep dark:text-white/55"
                }`}
              />

              <span>
                <span className="block text-sm font-semibold">
                  {option.label}
                </span>
                <span
                  className={`mt-0.5 block text-xs ${
                    active
                      ? "text-current/70"
                      : "text-taupeDeep dark:text-white/50"
                  }`}
                >
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}