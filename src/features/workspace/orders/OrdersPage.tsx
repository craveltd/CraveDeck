import { RevealText } from "../../../design-system/motion/Motion";
import {
  AlertCircle,
  Bike,
  Check,
  ChevronRight,
  Clock3,
  RefreshCw,
  Store,
  UtensilsCrossed,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import WorkspaceShell from "../shell/WorkspaceShell";
import type {
  VendorOrderLineSummary,
  VendorOrderStationSummary,
  VendorOrderSummary,
  VendorOrdersGateway,
  VendorOrdersSnapshot,
} from "./ordersGateway";

type OrdersPageProps = {
  gateway: VendorOrdersGateway;
  branchName?: string;
  operatingLabel?: string;
  canReceiveOrders?: boolean;
};

type PendingAction =
  | "accept"
  | "reject"
  | "start"
  | "ready";

function formattedTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OrderMediaTile({
  line,
  large = false,
}: {
  line: VendorOrderLineSummary;
  large?: boolean;
}) {
  const [failed, setFailed] =
    useState(false);

  const heroMedia =
    line.heroMedia;

  const imageAvailable =
    Boolean(heroMedia?.imageUrl) && !failed;

  const objectPosition =
    heroMedia?.focalPoint
      ? `${heroMedia.focalPoint.x * 100}% ${heroMedia.focalPoint.y * 100}%`
      : "50% 50%";

  return (
    <div
      className={[
        "relative shrink-0 overflow-hidden border border-white bg-[var(--crave-silver-100)] shadow-[0_0_0_1px_rgb(20_21_22_/_0.08)]",
        large
          ? "h-[70px] w-[76px] rounded-[10px]"
          : "h-[54px] w-[58px] rounded-[9px]",
      ].join(" ")}
      title={`${line.quantity}× ${line.offeringName}`}
    >
      {imageAvailable && heroMedia ? (
        <img
          src={heroMedia.imageUrl}
          alt={heroMedia.imageAlt}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
          style={{
            objectPosition,
          }}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[linear-gradient(145deg,var(--crave-silver-50),var(--crave-white))] px-1 text-center">
          <UtensilsCrossed
            className="h-4 w-4 text-[var(--crave-silver-500)]"
            strokeWidth={1.6}
          />

          {large && (
            <span className="mt-1.5 max-w-full truncate text-[8px] font-semibold uppercase tracking-[0.06em] text-[var(--crave-silver-500)]">
              {line.offeringName}
            </span>
          )}
        </div>
      )}

      {line.quantity > 1 && (
        <span className="absolute bottom-1 right-1 grid min-w-5 place-items-center rounded-[5px] bg-black/80 px-1 py-0.5 text-[8px] font-bold text-white backdrop-blur-sm">
          ×{line.quantity}
        </span>
      )}
    </div>
  );
}

function OrderMedia({
  order,
  large = false,
}: {
  order: VendorOrderSummary;
  large?: boolean;
}) {
  const visibleLines =
    order.lines.slice(0, 3);

  if (!visibleLines.length) {
    return (
      <div
        className={[
          "grid shrink-0 place-items-center rounded-[10px] border border-[var(--crave-silver-200)] bg-[var(--crave-silver-50)]",
          large
            ? "h-[70px] w-[76px]"
            : "h-[54px] w-[58px]",
        ].join(" ")}
      >
        <UtensilsCrossed
          className="h-4 w-4 text-[var(--crave-silver-500)]"
          strokeWidth={1.6}
        />
      </div>
    );
  }

  return (
    <div
      className="flex items-center -space-x-2"
      aria-label="Purchased offering images"
    >
      {visibleLines.map(
        (line, index) => (
          <div
            key={line.orderLineId}
            className="relative"
            style={{
              zIndex:
                visibleLines.length - index,
            }}
          >
            <OrderMediaTile
              line={line}
              large={large}
            />
          </div>
        )
      )}

      {order.lines.length > 3 && (
        <div
          className={[
            "relative grid shrink-0 place-items-center rounded-[9px] border border-white bg-[var(--crave-black)] font-semibold text-white shadow-[0_0_0_1px_rgb(20_21_22_/_0.08)]",
            large
              ? "h-[70px] w-[56px] text-[10px]"
              : "h-[54px] w-[44px] text-[9px]",
          ].join(" ")}
        >
          +{order.lines.length - 3}
        </div>
      )}
    </div>
  );
}
function StationState({
  station,
}: {
  station: VendorOrderStationSummary;
}) {
  const ready =
    station.progress === "READY";

  return (
    <div className="flex items-center justify-between gap-5 border-t border-[var(--detail-border)] py-2.5 first:border-t-0">
      <span className="text-xs font-semibold">
        {station.stationName}
      </span>

      <span
        className={[
          "inline-flex items-center gap-1.5 text-[11px] font-semibold",
          ready
            ? "text-[var(--success)]"
            : "text-[var(--crave-silver-600)]",
        ].join(" ")}
      >
        <span
          className={[
            "h-1.5 w-1.5 rounded-full",
            ready
              ? "bg-[var(--success)]"
              : station.progress === "PREPARING"
                ? "bg-[var(--warning)]"
                : "bg-[var(--crave-silver-400)]",
          ].join(" ")}
        />

        {station.progress === "READY"
          ? "Ready"
          : station.progress === "PREPARING"
            ? "Preparing"
            : "Pending"}
      </span>
    </div>
  );
}

function StationProgress({
  order,
}: {
  order: VendorOrderSummary;
}) {
  if (!order.stations?.length) {
    return null;
  }

  return (
    <div className="mt-4 rounded-[10px] border border-[var(--detail-border)] bg-[var(--detail-surface)] px-4">
      <div className="flex items-center gap-2 py-3">
        <UtensilsCrossed
          className="h-3.5 w-3.5"
          strokeWidth={1.8}
        />

        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--crave-silver-600)]">
          Workstations
        </span>
      </div>

      {order.stations.map((station) => (
        <StationState
          key={station.stationId}
          station={station}
        />
      ))}
    </div>
  );
}

function blockedStationLabel(
  order: VendorOrderSummary
) {
  const blocked =
    order.stations?.filter(
      (station) =>
        station.progress !== "READY"
    ) ?? [];

  if (!blocked.length) {
    return null;
  }

  if (blocked.length === 1) {
    return `Waiting on ${blocked[0].stationName}`;
  }

  return `Waiting on ${blocked.length} workstations`;
}

function SectionHeading({
  icon: Icon,
  title,
  count,
}: {
  icon: typeof AlertCircle;
  title: string;
  count: number;
}) {
  return (
    <div className="mb-4 flex items-center gap-4">
      <Icon
        className="h-5 w-5"
        strokeWidth={1.8}
      />

      <h2 className="font-serif text-[19px] font-semibold">
        {title}
      </h2>

      <span className="rounded-[7px] bg-[var(--detail-surface)] px-2 py-1 text-[11px] font-semibold text-[var(--crave-silver-600)]">
        {count}
      </span>

      <div className="h-px flex-1 bg-[var(--crave-silver-200)]" />
    </div>
  );
}

export default function OrdersPage({
  gateway,
  branchName = "Uyo Plaza",
  operatingLabel = "Open",
  canReceiveOrders = true,
}: OrdersPageProps) {
  const [snapshot, setSnapshot] =
    useState<VendorOrdersSnapshot | null>(null);

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(true);

  const [pending, setPending] =
    useState<{
      orderId: string;
      action: PendingAction;
    } | null>(null);

  const [rejectingOrderId, setRejectingOrderId] =
    useState<string | null>(null);

  const [rejectReason, setRejectReason] =
    useState("");

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      setSnapshot(await gateway.load());
    } catch {
      setSnapshot(null);
      setError(
        "Orders couldn't refresh. Try again before making another decision."
      );
    } finally {
      setIsLoading(false);
    }
  }, [gateway]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const totalActive = useMemo(() => {
    if (!snapshot) {
      return 0;
    }

    return (
      snapshot.awaitingDecision.length +
      snapshot.preparing.length +
      snapshot.readyForPickup.length
    );
  }, [snapshot]);

  async function perform(
    orderId: string,
    action: PendingAction,
    operation: () => Promise<void>
  ) {
    setPending({
      orderId,
      action,
    });
    setError("");

    try {
      await operation();
      setRejectingOrderId(null);
      setRejectReason("");
      setSnapshot(await gateway.load());
    } catch {
      setError(
        "That change couldn't be confirmed. The order was not advanced in Deck."
      );
    } finally {
      setPending(null);
    }
  }

  if (isLoading) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-white">
        <div className="flex items-center gap-3 text-sm font-medium text-[var(--crave-silver-600)]">
          <RefreshCw
            className="h-4 w-4 animate-spin"
            strokeWidth={1.8}
          />
          Getting orders ready.
        </div>
      </main>
    );
  }

  if (!snapshot) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-white px-6">
        <div className="max-w-sm">
          <AlertCircle
            className="h-5 w-5"
            strokeWidth={1.8}
          />

          <h1 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
            Orders didn't refresh.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--crave-silver-600)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void loadOrders()}
            className="mt-6 h-11 bg-[var(--crave-black)] px-5 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <WorkspaceShell
      active="orders"
      branchName={branchName}
      operatingLabel={operatingLabel}
      canReceiveOrders={canReceiveOrders}
      notificationCount={3}
      profileInitials="VO"
    >
      <main className="px-8 pb-12 pt-8 lg:px-12 xl:px-14">
        <div className="mx-auto max-w-[1380px] crave-stagger">
          <section className="flex items-end justify-between gap-8">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[var(--crave-silver-600)]">
                Orders
              </p>

              <RevealText as="h1" className="mt-2 font-serif text-[50px] font-semibold leading-[1.02] tracking-[-0.045em] lg:text-[58px]" text="Keep the kitchen moving." />

              <p className="crave-fade-late mt-2 text-[16px] text-[var(--crave-silver-600)]">
                Decisions first. Preparation next. Rider handoff when it's ready.
              </p>
            </div>

            <div className="hidden items-center gap-2 rounded-[10px] border border-[var(--crave-silver-200)] bg-[var(--crave-silver-25)] px-4 py-3 text-xs font-semibold lg:flex">
              <Store
                className="h-4 w-4"
                strokeWidth={1.8}
              />
              {totalActive} active at {branchName}
            </div>
          </section>

          <section className="mt-7 grid min-h-[92px] grid-cols-3 rounded-[11px] border border-[var(--crave-silver-200)]">
            <div className="flex items-center gap-4 border-r border-[var(--crave-silver-200)] px-6">
              <span className="font-serif text-[27px] font-semibold">
                {snapshot.awaitingDecision.length}
              </span>
              <span className="text-sm text-[var(--crave-silver-600)]">
                waiting
              </span>
            </div>

            <div className="flex items-center gap-4 border-r border-[var(--crave-silver-200)] px-6">
              <span className="font-serif text-[27px] font-semibold">
                {snapshot.preparing.length}
              </span>
              <span className="text-sm text-[var(--crave-silver-600)]">
                preparing
              </span>
            </div>

            <div className="flex items-center gap-4 px-6">
              <span className="font-serif text-[27px] font-semibold">
                {snapshot.readyForPickup.length}
              </span>
              <span className="text-sm text-[var(--crave-silver-600)]">
                ready for pickup
              </span>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-center gap-3 rounded-[10px] border border-[var(--detail-border-strong)] bg-[var(--detail-surface)] px-4 py-3 text-sm"
            >
              <AlertCircle
                className="h-4 w-4"
                strokeWidth={1.8}
              />
              {error}
            </div>
          )}

          <section className="mt-9">
            <SectionHeading
              icon={AlertCircle}
              title="Waiting on you"
              count={snapshot.awaitingDecision.length}
            />

            <div className="space-y-3">
              {snapshot.awaitingDecision.map(
                (order) => {
                  const isRejecting =
                    rejectingOrderId === order.orderId;

                  const accepting =
                    pending?.orderId === order.orderId &&
                    pending.action === "accept";

                  const rejecting =
                    pending?.orderId === order.orderId &&
                    pending.action === "reject";

                  return (
                    <article
                      key={order.orderId}
                      className="overflow-hidden rounded-[11px] border border-[var(--crave-silver-200)] bg-[var(--crave-silver-25)]"
                    >
                      <div className="grid min-h-[112px] grid-cols-[118px_150px_minmax(0,1fr)_auto] items-center">
                        <div className="flex justify-center pl-4">
                          <OrderMedia
                            order={order}
                            large
                          />
                        </div>

                        <div className="px-5">
                          <p className="text-sm font-medium text-[var(--crave-silver-600)]">
                            {order.reference}
                          </p>

                          <p className="mt-1 text-sm text-[var(--crave-silver-600)]">
                            {formattedTime(order.placedAt)}
                          </p>

                          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.08em]">
                            {order.offeringUnitCount} ordered
                          </p>
                        </div>

                        <div className="border-l border-dashed border-[var(--crave-silver-300)] px-7">
                          <p className="font-serif text-[21px] font-semibold tracking-[-0.02em]">
                            {order.itemSummary}
                          </p>

                          <p className="mt-1.5 text-sm text-[var(--crave-silver-600)]">
                            Confirm the kitchen can take this order.
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pr-5">
                          <button
                            type="button"
                            disabled={accepting || rejecting}
                            onClick={() =>
                              setRejectingOrderId(
                                isRejecting
                                  ? null
                                  : order.orderId
                              )
                            }
                            className="h-11 rounded-[8px] border border-[var(--crave-silver-300)] px-5 text-sm font-semibold transition-[background-color,border-color] duration-150 hover:bg-white disabled:opacity-40"
                          >
                            Reject
                          </button>

                          <button
                            type="button"
                            disabled={accepting || rejecting}
                            onClick={() =>
                              void perform(
                                order.orderId,
                                "accept",
                                () =>
                                  gateway.accept(
                                    order.orderId
                                  )
                              )
                            }
                            className="flex h-11 items-center gap-5 rounded-[8px] bg-[var(--crave-black)] px-5 text-sm font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:translate-y-px disabled:opacity-40"
                          >
                            {accepting
                              ? "Accepting..."
                              : "Accept order"}

                            {!accepting && (
                              <ChevronRight
                                className="h-4 w-4"
                                strokeWidth={1.8}
                              />
                            )}
                          </button>
                        </div>
                      </div>

                      {isRejecting && (
                        <div className="border-t border-[var(--crave-silver-200)] bg-white px-6 py-5">
                          <div className="flex items-start justify-between gap-6">
                            <div>
                              <p className="text-sm font-semibold">
                                Why can't you fulfil this order?
                              </p>

                              <p className="mt-1 text-xs text-[var(--crave-silver-600)]">
                                The reason should help explain the decision, not automate it.
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setRejectingOrderId(null);
                                setRejectReason("");
                              }}
                              className="grid h-8 w-8 place-items-center rounded-[8px] hover:bg-[var(--detail-surface)]"
                              aria-label="Cancel rejection"
                            >
                              <X
                                className="h-4 w-4"
                                strokeWidth={1.8}
                              />
                            </button>
                          </div>

                          <div className="mt-4 flex gap-3">
                            <input
                              value={rejectReason}
                              onChange={(event) =>
                                setRejectReason(
                                  event.target.value
                                )
                              }
                              placeholder="e.g. Item unavailable"
                              className="h-11 min-w-0 flex-1 rounded-[8px] border border-[var(--crave-silver-300)] bg-white px-4 text-sm outline-none transition focus:border-[var(--crave-black)] focus:ring-2 focus:ring-black/10"
                            />

                            <button
                              type="button"
                              disabled={
                                !rejectReason.trim() ||
                                rejecting
                              }
                              onClick={() =>
                                void perform(
                                  order.orderId,
                                  "reject",
                                  () =>
                                    gateway.reject(
                                      order.orderId,
                                      rejectReason.trim()
                                    )
                                )
                              }
                              className="h-11 rounded-[8px] bg-[var(--crave-black)] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              {rejecting
                                ? "Rejecting..."
                                : "Confirm rejection"}
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                }
              )}
            </div>
          </section>

          <section className="mt-10">
            <SectionHeading
              icon={UtensilsCrossed}
              title="In the kitchen"
              count={snapshot.preparing.length}
            />

            <div className="grid gap-4 xl:grid-cols-2">
              {snapshot.preparing.map(
                (order) => {
                  const blocked =
                    blockedStationLabel(order);

                  const markingReady =
                    pending?.orderId === order.orderId &&
                    pending.action === "ready";

                  const starting =
                    pending?.orderId === order.orderId &&
                    pending.action === "start";

                  return (
                    <article
                      key={order.orderId}
                      className="flex min-h-[270px] flex-col rounded-[11px] border border-[var(--crave-silver-200)] bg-white p-6"
                    >
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex min-w-0 items-start gap-5">
                          <OrderMedia
                            order={order}
                            large
                          />

                          <div className="min-w-0">
                            <p className="text-xs font-semibold tracking-[0.05em] text-[var(--crave-silver-600)]">
                            {order.reference}
                          </p>

                          <h3 className="mt-2 font-serif text-[22px] font-semibold tracking-[-0.025em]">
                            {order.itemSummary}
                          </h3>

                            <p className="mt-2 text-xs text-[var(--crave-silver-600)]">
                              Accepted · {formattedTime(order.placedAt)}
                            </p>
                          </div>
                        </div>

                        <span className="rounded-[7px] bg-[var(--detail-surface)] px-2.5 py-1.5 text-[11px] font-semibold">
                          Preparing
                        </span>
                      </div>

                      <StationProgress order={order} />

                      <div className="mt-auto flex items-end justify-between gap-5 pt-5">
                        <div className="text-xs text-[var(--crave-silver-600)]">
                          {order.rider.summary && (
                            <p className="flex items-center gap-2">
                              <Bike
                                className="h-3.5 w-3.5"
                                strokeWidth={1.8}
                              />
                              {order.rider.summary}
                            </p>
                          )}

                          {blocked && (
                            <p className="mt-2 flex items-center gap-2 font-semibold text-[var(--crave-black)]">
                              <Clock3
                                className="h-3.5 w-3.5"
                                strokeWidth={1.8}
                              />
                              {blocked}
                            </p>
                          )}
                        </div>

                        {order.actions.canStartPreparation && (
                          <button
                            type="button"
                            disabled={starting}
                            onClick={() =>
                              void perform(
                                order.orderId,
                                "start",
                                () =>
                                  gateway.startPreparation(
                                    order.orderId
                                  )
                              )
                            }
                            className="h-10 rounded-[8px] bg-[var(--crave-black)] px-4 text-sm font-semibold text-white disabled:opacity-40"
                          >
                            {starting
                              ? "Starting..."
                              : "Start preparation"}
                          </button>
                        )}

                        {order.preparation === "PREPARING" && (
                          <button
                            type="button"
                            disabled={
                              !order.actions.canMarkReady ||
                              markingReady
                            }
                            onClick={() =>
                              void perform(
                                order.orderId,
                                "ready",
                                () =>
                                  gateway.markReady(
                                    order.orderId
                                  )
                              )
                            }
                            className={[
                              "h-10 rounded-[8px] px-4 text-sm font-semibold",
                              order.actions.canMarkReady
                                ? "bg-[var(--crave-black)] text-white transition-opacity hover:opacity-90"
                                : "cursor-not-allowed border border-[var(--crave-silver-200)] bg-[var(--crave-silver-50)] text-[var(--crave-silver-500)]",
                            ].join(" ")}
                          >
                            {markingReady
                              ? "Marking ready..."
                              : "Mark ready"}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                }
              )}
            </div>
          </section>

          <section className="mt-10">
            <SectionHeading
              icon={Check}
              title="Ready for pickup"
              count={snapshot.readyForPickup.length}
            />

            <div className="overflow-hidden rounded-[11px] border border-[var(--crave-silver-200)]">
              {snapshot.readyForPickup.map(
                (order) => (
                  <article
                    key={order.orderId}
                    className="grid min-h-[88px] grid-cols-[96px_132px_minmax(0,1fr)_260px] items-center border-b border-[var(--crave-silver-200)] last:border-b-0"
                  >
                    <div className="flex justify-center pl-3">
                      <OrderMedia order={order} />
                    </div>

                    <div className="px-4">
                      <p className="text-sm font-medium text-[var(--crave-silver-600)]">
                        {order.reference}
                      </p>

                      <p className="mt-1 text-xs text-[var(--crave-silver-600)]">
                        {formattedTime(order.placedAt)}
                      </p>
                    </div>

                    <div className="border-l border-dashed border-[var(--crave-silver-300)] px-7">
                      <p className="font-serif text-[19px] font-semibold">
                        {order.itemSummary}
                      </p>

                      <p className="mt-1 text-xs font-semibold text-[var(--success)]">
                        Ready for pickup
                      </p>
                    </div>

                    <div className="flex items-center gap-2 px-6 text-sm text-[var(--crave-silver-600)]">
                      <Bike
                        className="h-4 w-4"
                        strokeWidth={1.8}
                      />

                      {order.rider.summary ??
                        "Waiting for rider"}
                    </div>
                  </article>
                )
              )}
            </div>
          </section>
        </div>
      </main>
    </WorkspaceShell>
  );
}



