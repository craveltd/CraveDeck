import {
  BarChart3,
  Bell,
  CircleDollarSign,
  ClipboardList,
  ChevronDown,
  CircleHelp,
  LayoutGrid,
  Settings,
  ShoppingBag,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import type {
  ReactNode,
} from "react";

import { useNavigate } from "react-router-dom";

import craveMark from "../../../assets/crave-mark-white.png";

export type WorkspaceDestination =
  | "today"
  | "orders"
  | "kitchen"
  | "catalog"
  | "branches"
  | "money"
  | "insights"
  | "settings";

type WorkspaceShellProps = {
  active: WorkspaceDestination;
  branchName: string;
  operatingLabel: string;
  canReceiveOrders: boolean;
  notificationCount?: number;
  profileInitials?: string;
  children: ReactNode;
  onNavigate?: (
    destination: WorkspaceDestination
  ) => void;
  onBranchClick?: () => void;
  onOperatingStateClick?: () => void;
  onNotificationsClick?: () => void;
  onHelpClick?: () => void;
  onProfileClick?: () => void;
};

const NAVIGATION_ROUTES: Partial<Record<WorkspaceDestination, string>> = {
  today: "/today",
  orders: "/orders",
  catalog: "/catalog",
};

const NAVIGATION: {
  key: WorkspaceDestination;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  {
    key: "today",
    label: "Today",
    icon: LayoutGrid,
  },
  {
    key: "orders",
    label: "Orders",
    icon: ShoppingBag,
  },
  {
    key: "kitchen",
    label: "Kitchen",
    icon: UtensilsCrossed,
  },
  {
    key: "catalog",
    label: "Catalog",
    icon: ClipboardList,
  },
  {
    key: "branches",
    label: "Branches",
    icon: Store,
  },
  {
    key: "money",
    label: "Money",
    icon: CircleDollarSign,
  },
  {
    key: "insights",
    label: "Insights",
    icon: BarChart3,
  },
];

function NavigationItem({
  active,
  label,
  icon: Icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: typeof LayoutGrid;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={
        active ? "page" : undefined
      }
      aria-disabled={!onClick}
      className={[
        "group flex h-[62px] w-[78px] flex-col items-center justify-center gap-1.5 rounded-[12px]",
        "transition-[background-color,color,transform] duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/35",
        active
          ? "bg-white/[0.10] text-white shadow-[inset_0_1px_0_rgb(255_255_255_/_0.08)]"
          : "text-white/68 hover:bg-white/[0.06] hover:text-white",
        onClick
          ? "cursor-pointer active:translate-y-px"
          : "cursor-default",
      ].join(" ")}
    >
      <Icon
        className="h-[20px] w-[20px]"
        strokeWidth={1.8}
      />

      <span className="text-[12px] font-medium tracking-[-0.01em]">
        {label}
      </span>
    </button>
  );
}

function TopControl({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const classes = [
    "flex h-11 items-center gap-2.5 rounded-[10px] border border-[var(--crave-silver-200)]",
    "bg-[var(--crave-white)] px-3.5 text-sm font-semibold text-[var(--crave-black)]",
    "shadow-[0_1px_0_rgb(20_21_22_/_0.02)]",
    "transition-[background-color,border-color,transform] duration-150",
    onClick
      ? "cursor-pointer hover:border-[var(--crave-silver-300)] hover:bg-[var(--crave-silver-25)] active:translate-y-px"
      : "cursor-default",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={classes}
      >
        {children}
      </button>
    );
  }

  return (
    <div className={classes}>
      {children}
    </div>
  );
}

export default function WorkspaceShell({
  active,
  branchName,
  operatingLabel,
  canReceiveOrders,
  notificationCount = 0,
  profileInitials = "VO",
  children,
  onNavigate,
  onBranchClick,
  onOperatingStateClick,
  onNotificationsClick,
  onHelpClick,
  onProfileClick,
}: WorkspaceShellProps) {
  const navigate = useNavigate();

  function navigationHandler(destination: WorkspaceDestination) {
    if (onNavigate) return () => onNavigate(destination);

    const to = NAVIGATION_ROUTES[destination];
    return to ? () => navigate(to) : undefined;
  }

  return (
    <div className="grid min-h-[100dvh] grid-cols-[112px_minmax(0,1fr)] bg-[var(--crave-white)] text-[var(--crave-black)]">
      <aside className="sticky top-0 flex h-[100dvh] flex-col items-center bg-[var(--crave-black)] px-[10px] py-5 text-white">
        <div className="flex h-[64px] items-center justify-center">
          <img
            src={craveMark}
            alt="Crave"
            className="h-[54px] w-[62px] object-contain"
          />
        </div>

        <nav
          aria-label="Crave Deck"
          className="mt-6 flex flex-1 flex-col items-center gap-2"
        >
          {NAVIGATION.map(
            ({
              key,
              label,
              icon,
            }) => (
              <NavigationItem
                key={key}
                active={active === key}
                label={label}
                icon={icon}
                onClick={navigationHandler(key)}
              />
            )
          )}
        </nav>

        <div className="flex w-full flex-col items-center">
          <div className="mb-3 h-px w-[58px] bg-white/15" />

          <NavigationItem
            active={active === "settings"}
            label="Settings"
            icon={Settings}
            onClick={
              onNavigate
                ? () => onNavigate("settings")
                : undefined
            }
          />

          <NavigationItem
            active={false}
            label="Help"
            icon={CircleHelp}
            onClick={onHelpClick}
          />

          {onProfileClick ? (
            <button
              type="button"
              onClick={onProfileClick}
              aria-label="Open profile"
              className="mt-3 grid h-12 w-12 place-items-center rounded-full bg-white text-[13px] font-semibold text-[var(--crave-black)] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
            >
              {profileInitials}
            </button>
          ) : (
            <div className="mt-3 grid h-12 w-12 place-items-center rounded-full bg-white text-[13px] font-semibold text-[var(--crave-black)]">
              {profileInitials}
            </div>
          )}
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-[88px] items-center justify-between border-b border-[var(--crave-silver-200)] bg-[rgb(255_255_255_/_0.94)] px-8 backdrop-blur-md lg:px-12 xl:px-14">
          <div className="flex items-baseline gap-2">
            <span className="text-[27px] font-bold tracking-[-0.055em]">
              CRAVE
            </span>

            <span className="text-[26px] font-normal tracking-[-0.055em]">
              Deck
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <TopControl
              onClick={onBranchClick}
              className="min-w-[148px] justify-between"
            >
              <span className="flex items-center gap-2">
                <Store
                  className="h-[17px] w-[17px]"
                  strokeWidth={1.8}
                />

                {branchName}
              </span>

              <ChevronDown
                className="h-4 w-4 text-[var(--crave-silver-600)]"
                strokeWidth={1.8}
              />
            </TopControl>

            <TopControl
              onClick={onOperatingStateClick}
              className="min-w-[105px] justify-between"
            >
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={[
                    "h-2 w-2 rounded-full",
                    canReceiveOrders
                      ? "bg-[var(--success)]"
                      : "bg-[var(--warning)]",
                  ].join(" ")}
                />

                {operatingLabel}
              </span>

              <ChevronDown
                className="h-4 w-4 text-[var(--crave-silver-600)]"
                strokeWidth={1.8}
              />
            </TopControl>

            <div className="relative">
              {onNotificationsClick ? (
                <button
                  type="button"
                  onClick={onNotificationsClick}
                  aria-label="Notifications"
                  className="grid h-11 w-11 place-items-center rounded-[10px] border border-[var(--crave-silver-200)] bg-white transition-[background-color,border-color,transform] duration-150 hover:border-[var(--crave-silver-300)] hover:bg-[var(--crave-silver-25)] active:translate-y-px"
                >
                  <Bell
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.8}
                  />
                </button>
              ) : (
                <div className="grid h-11 w-11 place-items-center rounded-[10px] border border-[var(--crave-silver-200)] bg-white">
                  <Bell
                    className="h-[18px] w-[18px]"
                    strokeWidth={1.8}
                  />
                </div>
              )}

              {notificationCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--crave-black)] px-1 text-[10px] font-bold text-white">
                  {notificationCount > 99
                    ? "99+"
                    : notificationCount}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="min-h-[calc(100dvh-88px)]">
          {children}
        </div>
      </div>
    </div>
  );
}

