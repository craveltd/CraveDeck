import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Shell from "../layout/Shell";
import OverviewView from "./OverviewView";
import OrdersView from "./OrdersView";
import CatalogView from "./CatalogView";
import AvailabilityView from "./AvailabilityView";
import OnboardingView from "./OnboardingView";
import EarningsView from "./EarningsView";
import AnalyticsView from "./AnalyticsView";
import TeamView from "./TeamView";
import { startLiveSimulation } from "../../stores/useCraveStore";

export type ViewKey =
  | "overview"
  | "orders"
  | "catalog"
  | "availability"
  | "onboarding"
  | "earnings"
  | "analytics"
  | "team";

export default function MainWorkspace() {
  const [view, setView] = useState<ViewKey>("overview");

  useEffect(() => {
    const stopSimulation = startLiveSimulation();

    return stopSimulation;
  }, []);

  return (
    <Shell view={view} onNavigate={setView}>
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {view === "overview" && <OverviewView onNavigate={setView} />}
          {view === "orders" && <OrdersView />}
          {view === "catalog" && <CatalogView />}
          {view === "availability" && <AvailabilityView />}
          {view === "onboarding" && <OnboardingView />}
          {view === "earnings" && <EarningsView />}
          {view === "analytics" && <AnalyticsView />}
          {view === "team" && <TeamView />}
        </motion.div>
      </AnimatePresence>
    </Shell>
  );
}
