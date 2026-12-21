import { CountUp, RevealText } from "../../../design-system/motion/Motion";
import {
  AlertCircle,
  Bike,
  Check,
  ChevronRight,
  Clock3,
  RefreshCw,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import WorkspaceShell from "../shell/WorkspaceShell";
import type {
  TodayGateway,
  TodayOrderSummary,
  TodaySnapshot,
} from "./todayGateway";

type TodayPageProps = {
  gateway: TodayGateway;
};

function headline(snapshot: TodaySnapshot) {
  if (snapshot.awaitingDecisionCount === 1) {
    return "One order is waiting on you.";
  }

  if (snapshot.awaitingDecisionCount > 1) {
    return `${snapshot.awaitingDecisionCount} orders are waiting on you.`;
  }

  if (
    snapshot.preparingCount > 0 ||
    snapshot.readyForPickupCount > 0
  ) {
    return "The kitchen is moving.";
  }

  return "You're clear for now.";
}

function formattedTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OrderState({
  order,
}: {
  order: TodayOrderSummary;
}) {
  if (order.attention === "READY_FOR_PICKUP") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-[var(--success-surface)] px-2 py-1 text-[11px] font-semibold">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
        Ready for pickup
      </span>
    );
  }

  if (order.attention === "AWAITING_VENDOR_DECISION") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-[var(--detail-surface)] px-2 py-1 text-[11px] font-semibold">
        <AlertCircle
          className="h-3 w-3"
          strokeWidth={1.8}
        />
        Needs decision
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-[var(--detail-surface)] px-2 py-1 text-[11px] font-semibold">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--crave-silver-500)]" />
      Preparing
    </span>
  );
}

function ActiveOrderRow({
  order,
}: {
  order: TodayOrderSummary;
}) {
  return (
    <article className="grid min-h-[78px] grid-cols-[118px_74px_minmax(0,1fr)_190px_150px] items-center border-b border-[var(--crave-silver-200)] last:border-b-0">
      <div className="px-5">
        <p className="text-[12px] font-medium text-[var(--crave-silver-600)]">
          {order.reference}
        </p>

        <p className="mt-1 text-[12px] text-[var(--crave-silver-600)]">
          {formattedTime(order.placedAt)}
        </p>
      </div>

      <div className="flex h-10 w-10 items-center justify-center rounded-[9px] border border-[var(--crave-silver-200)] bg-[var(--crave-white)]">
        {order.attention === "READY_FOR_PICKUP" ? (
          <ShoppingBag
            className="h-[18px] w-[18px]"
            strokeWidth={1.7}
          />
        ) : (
          <UtensilsCrossed
            className="h-[18px] w-[18px]"
            strokeWidth={1.7}
          />
        )}
      </div>

      <div className="min-w-0 px-2">
        <p className="truncate font-serif text-[18px] font-semibold tracking-[-0.02em]">
          {order.itemSummary}
        </p>

        <div className="mt-1.5">
          <OrderState order={order} />
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm text-[var(--crave-silver-700)]">
        {order.riderSummary ? (
          <>
            <Bike
              className="h-[17px] w-[17px]"
              strokeWidth={1.8}
            />
            {order.riderSummary}
          </>
        ) : (
          <>
            <Clock3
              className="h-[17px] w-[17px]"
              strokeWidth={1.8}
            />
            about {order.preparationEstimateMinutes ?? 0} min
          </>
        )}
      </div>

      <div className="flex justify-end pr-5">
        <button
          type="button"
          className="flex h-10 items-center gap-5 rounded-[8px] border border-[var(--crave-silver-200)] px-4 text-sm font-semibold transition-[background-color,border-color,transform] duration-150 hover:border-[var(--crave-silver-300)] hover:bg-[var(--crave-silver-25)] active:translate-y-px"
        >
          View details

          <ChevronRight
            className="h-4 w-4"
            strokeWidth={1.8}
          />
        </button>
      </div>
    </article>
  );
}

export default function TodayPage({
  gateway,
}: TodayPageProps) {
  const [snapshot, setSnapshot] =
    useState<TodaySnapshot | null>(null);

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const loadToday = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const nextSnapshot =
        await gateway.load();

      setSnapshot(nextSnapshot);
    } catch {
      setSnapshot(null);
      setError(
        "Today couldn't refresh. Your workspace is still here."
      );
    } finally {
      setIsLoading(false);
    }
  }, [gateway]);

  useEffect(() => {
    void loadToday();
  }, [loadToday]);

  if (isLoading) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-white">
        <div className="flex items-center gap-3 text-sm font-medium text-[var(--crave-silver-600)]">
          <RefreshCw
            className="h-4 w-4 animate-spin"
            strokeWidth={1.8}
          />
          Getting today ready.
        </div>
      </main>
    );
  }

  if (!snapshot || error) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-white px-6">
        <div className="max-w-sm">
          <AlertCircle
            className="h-5 w-5"
            strokeWidth={1.8}
          />

          <h1 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
            Today didn't refresh.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--crave-silver-600)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadToday()}
            className="mt-6 h-11 bg-[var(--crave-black)] px-5 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const priorityOrder =
    snapshot.attentionOrders[0];

  return (
    <WorkspaceShell
      active="today"
      branchName={snapshot.branch.branchName}
      operatingLabel={snapshot.branch.operatingLabel}
      canReceiveOrders={snapshot.branch.canReceiveOrders}
      notificationCount={3}
      profileInitials="VO"
    >
      <main className="px-8 pb-8 pt-8 lg:px-12 xl:px-14">
        <div className="mx-auto max-w-[1380px] crave-stagger">
          <section>
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[var(--crave-silver-600)]">
              Today
            </p>

            <RevealText as="h1" className="mt-2 max-w-[900px] font-serif text-[50px] font-semibold leading-[1.02] tracking-[-0.045em] lg:text-[58px]" text={headline(snapshot)} />

            <p className="crave-fade-late mt-2 text-[16px] text-[var(--crave-silver-600)]">
              Here's what's happening at{" "}
              {snapshot.branch.branchName} right now.
            </p>
          </section>

          <section className="mt-6 grid min-h-[108px] grid-cols-[1fr_1fr_1.2fr_230px] items-center rounded-[11px] border border-[var(--crave-silver-200)]">
            <div className="flex items-center gap-5 border-r border-[var(--crave-silver-200)] px-6">
              <div className="grid h-12 w-12 place-items-center rounded-[9px] border border-[var(--crave-silver-200)]">
                <UtensilsCrossed
                  className="h-5 w-5"
                  strokeWidth={1.7}
                />
              </div>

              <div>
                <p className="font-serif text-[28px] font-semibold leading-none">
                  <CountUp value={snapshot.preparingCount} />
                </p>
                <p className="mt-1.5 text-sm text-[var(--crave-silver-600)]">
                  Preparing
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 border-r border-[var(--crave-silver-200)] px-6">
              <div className="grid h-12 w-12 place-items-center rounded-[9px] border border-[var(--crave-silver-200)]">
                <ShoppingBag
                  className="h-5 w-5"
                  strokeWidth={1.7}
                />
              </div>

              <div>
                <p className="font-serif text-[28px] font-semibold leading-none">
                  <CountUp value={snapshot.readyForPickupCount} />
                </p>
                <p className="mt-1.5 text-sm text-[var(--crave-silver-600)]">
                  Ready
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 border-r border-[var(--crave-silver-200)] px-6">
              <Bike
                className="h-7 w-7"
                strokeWidth={1.7}
              />

              <div>
                <p className="font-serif text-[28px] font-semibold leading-none">
                  <CountUp value={snapshot.ridersInboundCount} />
                </p>
                <p className="mt-1.5 text-sm text-[var(--crave-silver-600)]">
                  Riders inbound
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 px-6">
              <Clock3
                className="h-5 w-5"
                strokeWidth={1.7}
              />

              <div>
                <p className="text-xs text-[var(--crave-silver-600)]">
                  Last updated
                </p>

                <p className="mt-1 text-sm font-semibold">
                  10:24 AM
                </p>
              </div>
            </div>
          </section>

          <section className="mt-8">
            <div className="mb-4 flex items-center gap-4">
              <AlertCircle
                className="h-5 w-5"
                strokeWidth={1.8}
              />

              <h2 className="font-serif text-[19px] font-semibold">
                Waiting on you
              </h2>

              <div className="h-px flex-1 bg-[var(--crave-silver-200)]" />
            </div>

            {priorityOrder ? (
              <article className="grid min-h-[90px] grid-cols-[86px_155px_minmax(0,1fr)_190px_185px] items-center rounded-[11px] border border-[var(--crave-silver-200)] bg-[var(--crave-silver-25)]">
                <div className="grid place-items-center">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[var(--crave-black)] text-white">
                    <AlertCircle
                      className="h-[17px] w-[17px]"
                      strokeWidth={1.8}
                    />
                  </div>
                </div>

                <div className="border-l border-dashed border-[var(--crave-silver-300)] pl-6">
                  <p className="text-sm font-medium text-[var(--crave-silver-600)]">
                    {priorityOrder.reference}
                  </p>

                  <p className="mt-1 text-sm text-[var(--crave-silver-600)]">
                    {formattedTime(priorityOrder.placedAt)}
                  </p>
                </div>

                <div className="min-w-0 px-6">
                  <p className="truncate font-serif text-[20px] font-semibold tracking-[-0.02em]">
                    {priorityOrder.itemSummary}
                  </p>

                  <p className="mt-1 text-sm text-[var(--crave-silver-600)]">
                    Customer decision needed
                  </p>
                </div>

                <div>
                  <OrderState order={priorityOrder} />
                </div>

                <div className="flex justify-end pr-5">
                  <button
                    type="button"
                    className="flex h-11 items-center gap-7 rounded-[8px] bg-[var(--crave-black)] px-5 text-sm font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:translate-y-px"
                  >
                    Review order

                    <ChevronRight
                      className="h-4 w-4"
                      strokeWidth={1.8}
                    />
                  </button>
                </div>
              </article>
            ) : (
              <div className="flex items-center gap-3 rounded-[11px] border border-[var(--crave-silver-200)] px-6 py-5 text-sm">
                <Check
                  className="h-4 w-4"
                  strokeWidth={1.8}
                />
                Nothing is waiting on you.
              </div>
            )}
          </section>

          <section className="mt-7">
            <div className="mb-4 flex items-center gap-4">
              <Bike
                className="h-5 w-5"
                strokeWidth={1.8}
              />

              <h2 className="font-serif text-[19px] font-semibold">
                Moving now
              </h2>

              <div className="h-px flex-1 bg-[var(--crave-silver-200)]" />
            </div>

            <div className="overflow-hidden rounded-[11px] border border-[var(--crave-silver-200)]">
              {snapshot.activeOrders.map(
                (order) => (
                  <ActiveOrderRow
                    key={order.orderId}
                    order={order}
                  />
                )
              )}
            </div>
          </section>

          <footer className="mt-8 flex items-center justify-center gap-5 text-[11px] font-medium tracking-[0.11em] text-[var(--crave-silver-500)]">
            <span className="h-px w-28 bg-[var(--crave-silver-200)]" />

            <span>
              Fast. Reliable. Unapologetically delicious.
            </span>

            <span className="h-px w-28 bg-[var(--crave-silver-200)]" />
          </footer>
        </div>
      </main>
    </WorkspaceShell>
  );
}
