import DesktopBridge from "./desktop/DesktopBridge";
import { lazy, Suspense, type ReactNode } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import BranchSetupPage from "./features/auth/pages/BranchSetupPage";
import LoginPage from "./features/auth/pages/LoginPage";
import RestaurantSetupPage from "./features/auth/pages/RestaurantSetupPage";
import SignUpPage from "./features/auth/pages/SignUpPage";
import { catalogPreviewGateway } from "./features/workspace/catalog/catalogPreviewGateway";
import { payoutPreviewGateway } from "./features/onboarding/services/payoutPreviewGateway";
import { ordersPreviewGateway } from "./features/workspace/orders/ordersPreviewGateway";
import { todayPreviewGateway } from "./features/workspace/today/todayPreviewGateway";

const PickupLocationPage = lazy(
  () => import("./features/onboarding/pages/PickupLocationPage")
);
const OperatingHoursPage = lazy(
  () => import("./features/onboarding/pages/OperatingHoursPage")
);
const PayoutAccountPage = lazy(
  () => import("./features/onboarding/pages/PayoutAccountPage")
);
const TodayPage = lazy(() => import("./features/workspace/today/TodayPage"));
const OrdersPage = lazy(() => import("./features/workspace/orders/OrdersPage"));
const CatalogPage = lazy(
  () => import("./features/workspace/catalog/CatalogPage")
);

function Loading({ label }: { label: string }) {
  return (
    <div className="grid min-h-[100dvh] place-items-center bg-background text-sm text-muted-foreground">
      {label}
    </div>
  );
}

function Lazy({ label, children }: { label: string; children: ReactNode }) {
  return <Suspense fallback={<Loading label={label} />}>{children}</Suspense>;
}

function PageEnter({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const inWorkspace = ["/today", "/orders", "/catalog"].includes(pathname);

  return (
    <div key={pathname} className={inWorkspace ? undefined : "crave-page"}>
      {children}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <DesktopBridge />
      <PageEnter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />

        <Route path="/onboarding/restaurant" element={<RestaurantSetupPage />} />
        <Route path="/onboarding/branch" element={<BranchSetupPage />} />
        <Route
          path="/onboarding/pickup"
          element={
            <Lazy label="Loading pickup map...">
              <PickupLocationPage />
            </Lazy>
          }
        />
        <Route
          path="/onboarding/hours"
          element={
            <Lazy label="Loading branch setup...">
              <OperatingHoursPage />
            </Lazy>
          }
        />

        <Route
          path="/onboarding/payout"
          element={
            <Lazy label="Loading payout setup...">
              <PayoutAccountPage gateway={payoutPreviewGateway} />
            </Lazy>
          }
        />

        <Route
          path="/today"
          element={
            <Lazy label="Loading Today...">
              <TodayPage gateway={todayPreviewGateway} />
            </Lazy>
          }
        />
        <Route
          path="/orders"
          element={
            <Lazy label="Loading Orders...">
              <OrdersPage gateway={ordersPreviewGateway} />
            </Lazy>
          }
        />
        <Route
          path="/catalog"
          element={
            <Lazy label="Loading Catalog...">
              <CatalogPage gateway={catalogPreviewGateway} />
            </Lazy>
          }
        />

        <Route path="/" element={<Navigate to="/today" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      </PageEnter>
    </BrowserRouter>
  );
}

export default App;
