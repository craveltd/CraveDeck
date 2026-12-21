import { RevealText } from "../../../design-system/motion/Motion";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  Copy,
} from "lucide-react";
import {
  type FormEvent,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import {
  type BranchOperatingScheduleEntry,
  type OperatingDay,
  useVendorOnboardingDraft,
} from "../state/useVendorOnboardingDraft";

const DAYS: {
  day: OperatingDay;
  label: string;
  shortLabel: string;
}[] = [
  {
    day: "MONDAY",
    label: "Monday",
    shortLabel: "Mon",
  },
  {
    day: "TUESDAY",
    label: "Tuesday",
    shortLabel: "Tue",
  },
  {
    day: "WEDNESDAY",
    label: "Wednesday",
    shortLabel: "Wed",
  },
  {
    day: "THURSDAY",
    label: "Thursday",
    shortLabel: "Thu",
  },
  {
    day: "FRIDAY",
    label: "Friday",
    shortLabel: "Fri",
  },
  {
    day: "SATURDAY",
    label: "Saturday",
    shortLabel: "Sat",
  },
  {
    day: "SUNDAY",
    label: "Sunday",
    shortLabel: "Sun",
  },
];

const WEEKDAYS: OperatingDay[] = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
];

const WEEKEND: OperatingDay[] = [
  "SATURDAY",
  "SUNDAY",
];

function sortSchedule(
  schedule: BranchOperatingScheduleEntry[]
) {
  return [...schedule].sort(
    (left, right) =>
      DAYS.findIndex(
        (item) => item.day === left.day
      ) -
      DAYS.findIndex(
        (item) => item.day === right.day
      )
  );
}

function formatHours(
  entry:
    | BranchOperatingScheduleEntry
    | undefined
) {
  if (!entry) {
    return "Not set";
  }

  if (!entry.isOpen) {
    return "Closed";
  }

  if (
    !entry.opensAt ||
    !entry.closesAt
  ) {
    return "Hours incomplete";
  }

  return `${entry.opensAt} – ${entry.closesAt}`;
}

export default function OperatingHoursPage() {
  const navigate = useNavigate();

  const branchName = useVendorOnboardingDraft(
    (state) => state.branchName
  );

  const savedSchedule =
    useVendorOnboardingDraft(
      (state) => state.operatingSchedule
    );

  const setOperatingSchedule =
    useVendorOnboardingDraft(
      (state) => state.setOperatingSchedule
    );

  const [schedule, setSchedule] =
    useState<BranchOperatingScheduleEntry[]>(
      savedSchedule
    );

  const [selectedDay, setSelectedDay] =
    useState<OperatingDay>(
      savedSchedule[0]?.day ?? "MONDAY"
    );

  const [error, setError] =
    useState("");

  const [isSaved, setIsSaved] =
    useState(false);

  const selectedEntry = schedule.find(
    (entry) => entry.day === selectedDay
  );

  const selectedDayLabel =
    DAYS.find(
      (item) => item.day === selectedDay
    )?.label ?? selectedDay;

  function upsertEntry(
    entry: BranchOperatingScheduleEntry
  ) {
    setSchedule((current) =>
      sortSchedule([
        ...current.filter(
          (item) =>
            item.day !== entry.day
        ),
        entry,
      ])
    );

    setIsSaved(false);
    setError("");
  }

  function markOpen() {
    upsertEntry({
      day: selectedDay,
      isOpen: true,
      opensAt:
        selectedEntry?.opensAt ?? null,
      closesAt:
        selectedEntry?.closesAt ?? null,
    });
  }

  function markClosed() {
    upsertEntry({
      day: selectedDay,
      isOpen: false,
      opensAt: null,
      closesAt: null,
    });
  }

  function setTime(
    field: "opensAt" | "closesAt",
    value: string
  ) {
    upsertEntry({
      day: selectedDay,
      isOpen: true,
      opensAt:
        field === "opensAt"
          ? value
          : selectedEntry?.opensAt ??
            null,
      closesAt:
        field === "closesAt"
          ? value
          : selectedEntry?.closesAt ??
            null,
    });
  }

  function copySelectedTo(
    targetDays: OperatingDay[]
  ) {
    if (!selectedEntry) {
      setError(
        `Set ${selectedDayLabel} first.`
      );
      return;
    }

    if (
      selectedEntry.isOpen &&
      (
        !selectedEntry.opensAt ||
        !selectedEntry.closesAt ||
        selectedEntry.opensAt ===
          selectedEntry.closesAt
      )
    ) {
      setError(
        `Finish ${selectedDayLabel}'s opening and closing times first.`
      );
      return;
    }

    const remaining = schedule.filter(
      (entry) =>
        !targetDays.includes(entry.day)
    );

    const copied = targetDays.map(
      (day) => ({
        ...selectedEntry,
        day,
      })
    );

    setSchedule(
      sortSchedule([
        ...remaining,
        ...copied,
      ])
    );

    setIsSaved(false);
    setError("");
  }

  function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const missingDays = DAYS.filter(
      ({ day }) =>
        !schedule.some(
          (entry) => entry.day === day
        )
    );

    if (missingDays.length > 0) {
      setError(
        "Set hours or mark closed for every day."
      );
      return;
    }

    const incompleteOpenDay =
      schedule.find(
        (entry) =>
          entry.isOpen &&
          (
            !entry.opensAt ||
            !entry.closesAt ||
            entry.opensAt ===
              entry.closesAt
          )
      );

    if (incompleteOpenDay) {
      const label =
        DAYS.find(
          (item) =>
            item.day ===
            incompleteOpenDay.day
        )?.label ??
        incompleteOpenDay.day;

      setError(
        `Finish ${label}'s opening and closing times.`
      );
      return;
    }

    setOperatingSchedule(
      sortSchedule(schedule)
    );

    setError("");
    setIsSaved(true);
    navigate("/onboarding/payout");
  }

  return (
    <main className="min-h-[100dvh] bg-background text-foreground">
      <div className="grid min-h-[100dvh] lg:grid-cols-[0.9fr_1.1fr]">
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
                navigate("/onboarding/pickup")
              }
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </header>

          <div className="flex flex-1 items-center">
            <div className="w-full max-w-[524px] my-6 rounded-[28px] border border-border bg-card p-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.18)]">
              <div className="mb-8">
                <div className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-surface-subtle">
                  <Clock3 className="h-5 w-5" />
                </div>

                <span className="mb-4 block w-fit rounded-full bg-surface-subtle px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Step 5</span>
                <RevealText as="h1" className="text-[40px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[48px]" text="When do you usually serve?" />

                <p className="crave-fade-late mt-4 max-w-md text-[15px] leading-6 text-muted-foreground">
                  Set the regular hours for{" "}
                  {branchName || "this branch"}.
                  You can still pause or close the
                  branch independently during live
                  operations.
                </p>
              </div>

              <form
                onSubmit={handleSave}
                className="crave-stagger space-y-6"
              >
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Choose a day
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {DAYS.map(
                      ({
                        day,
                        shortLabel,
                      }) => {
                        const configured =
                          schedule.some(
                            (entry) =>
                              entry.day === day
                          );

                        const selected =
                          selectedDay === day;

                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => {
                              setSelectedDay(day);
                              setError("");
                            }}
                            className={[
                              "relative min-w-12 border px-3 py-2 text-xs font-semibold transition",
                              selected
                                ? "border-foreground bg-foreground text-background"
                                : "border-border bg-card hover:bg-surface-interactive",
                            ].join(" ")}
                          >
                            {shortLabel}

                            {configured &&
                              !selected && (
                                <span className="absolute -right-1 -top-1 grid h-3.5 w-3.5 place-items-center rounded-full bg-foreground text-background">
                                  <Check className="h-2.5 w-2.5" />
                                </span>
                              )}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                <div className="border-y border-border py-5">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-lg font-semibold">
                        {selectedDayLabel}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatHours(
                          selectedEntry
                        )}
                      </p>
                    </div>

                    <div className="flex border border-border">
                      <button
                        type="button"
                        onClick={markOpen}
                        className={[
                          "px-4 py-2 text-xs font-semibold transition",
                          selectedEntry?.isOpen
                            ? "bg-foreground text-background"
                            : "hover:bg-surface-interactive",
                        ].join(" ")}
                      >
                        Open
                      </button>

                      <button
                        type="button"
                        onClick={markClosed}
                        className={[
                          "border-l border-border px-4 py-2 text-xs font-semibold transition",
                          selectedEntry &&
                          !selectedEntry.isOpen
                            ? "bg-foreground text-background"
                            : "hover:bg-surface-interactive",
                        ].join(" ")}
                      >
                        Closed
                      </button>
                    </div>
                  </div>

                  {selectedEntry?.isOpen && (
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="mb-2 block text-xs font-semibold text-muted-foreground">
                          Opens
                        </span>

                        <input
                          type="time"
                          value={
                            selectedEntry.opensAt ??
                            ""
                          }
                          onChange={(event) =>
                            setTime(
                              "opensAt",
                              event.target.value
                            )
                          }
                          className="h-11 w-full border border-input bg-surface-subtle focus:bg-card px-3 text-sm outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-2 block text-xs font-semibold text-muted-foreground">
                          Closes
                        </span>

                        <input
                          type="time"
                          value={
                            selectedEntry.closesAt ??
                            ""
                          }
                          onChange={(event) =>
                            setTime(
                              "closesAt",
                              event.target.value
                            )
                          }
                          className="h-11 w-full border border-input bg-surface-subtle focus:bg-card px-3 text-sm outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                        />
                      </label>
                    </div>
                  )}
                </div>

                <div>
                  <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    <Copy className="h-3.5 w-3.5" />
                    Apply this day
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        copySelectedTo(
                          WEEKDAYS
                        )
                      }
                      className="border border-input bg-surface-subtle focus:bg-card px-3 py-2 text-xs font-semibold transition hover:bg-surface-interactive"
                    >
                      To weekdays
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        copySelectedTo(
                          WEEKEND
                        )
                      }
                      className="border border-input bg-surface-subtle focus:bg-card px-3 py-2 text-xs font-semibold transition hover:bg-surface-interactive"
                    >
                      To weekend
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        copySelectedTo(
                          DAYS.map(
                            ({ day }) => day
                          )
                        )
                      }
                      className="border border-input bg-surface-subtle focus:bg-card px-3 py-2 text-xs font-semibold transition hover:bg-surface-interactive"
                    >
                      To every day
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-sm leading-5 text-destructive"
                  >
                    {error}
                  </p>
                )}

                {isSaved && (
                  <p
                    aria-live="polite"
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <Check className="h-4 w-4" />
                    Operating hours saved.
                  </p>
                )}

                <button
                  type="submit"
                  className="flex h-[52px] w-full items-center justify-center bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-12px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 disabled:shadow-none"
                >
                  Save operating hours
                </button>
              </form>
            </div>
          </div>

          <footer className="flex items-center justify-between pb-1 text-[11px] text-muted-foreground">
            <span>Crave Deck</span>
            <span>Operating hours</span>
          </footer>
        </section>

        <section className="flex min-h-[55vh] flex-col bg-surface-subtle px-6 py-8 sm:px-10 lg:min-h-[100dvh] lg:px-14 xl:px-20">
          <div className="mx-auto flex w-full max-w-[620px] flex-1 flex-col justify-center">
            <div className="mb-9">
              <CalendarDays className="mb-5 h-5 w-5 text-muted-foreground" />

              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Your week
              </p>

              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                Regular service,
                clearly understood.
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                These are planned trading hours,
                not the branch's live open/closed
                state. Crave will treat those as
                separate operational signals.
              </p>
            </div>

            <div className="border-t border-border">
              {DAYS.map(
                ({ day, label }) => {
                  const entry =
                    schedule.find(
                      (item) =>
                        item.day === day
                    );

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() =>
                        setSelectedDay(day)
                      }
                      className="flex w-full items-center justify-between gap-5 border-b border-border py-4 text-left transition hover:pl-1"
                    >
                      <span className="text-sm font-semibold">
                        {label}
                      </span>

                      <span
                        className={[
                          "text-sm",
                          entry
                            ? "text-foreground"
                            : "text-muted-foreground",
                        ].join(" ")}
                      >
                        {formatHours(entry)}
                      </span>
                    </button>
                  );
                }
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
