import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import MainWorkspace from "./components/views/MainWorkspace";
import BranchSetupPage from "./features/auth/pages/BranchSetupPage";
import PickupMapCanvas from "./features/onboarding/components/PickupMapCanvas";
const PickupLocationPage = lazy(
  () => import("./features/onboarding/pages/PickupLocationPage")
);

const OperatingHoursPage = lazy(
  () => import("./features/onboarding/pages/OperatingHoursPage")
);

const TodayPage = lazy(
() => import("./features/workspace/today/TodayPage")
);
import { todayPreviewGateway } from "./features/workspace/today/todayPreviewGateway";

const OrdersPage = lazy(
() => import("./features/workspace/orders/OrdersPage")
);
import { ordersPreviewGateway } from "./features/workspace/orders/ordersPreviewGateway";

const CatalogPage = lazy(
  () => import("./features/workspace/catalog/CatalogPage")
);
import { catalogPreviewGateway } from "./features/workspace/catalog/catalogPreviewGateway";
import LoginPage from "./features/auth/pages/LoginPage";
import RestaurantSetupPage from "./features/auth/pages/RestaurantSetupPage";
import SignUpPage from "./features/auth/pages/SignUpPage";
import { startLiveSimulation } from "./stores/useCraveStore";

function App() {
return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/map-react-test"
          element={
            <main className="relative h-[100dvh] w-full">
              <PickupMapCanvas />
            </main>
          }
        />
        <Route path="/signup" element={<SignUpPage />} />
        <Route
          path="/onboarding/restaurant"
          element={<RestaurantSetupPage />}
        />
        <Route
          path="/onboarding/branch"
          element={<BranchSetupPage />}
        />
        <Route
          path="/onboarding/pickup"
          element={
            <Suspense
              fallback={
                <div className="grid min-h-[100dvh] place-items-center bg-background text-sm text-muted-foreground">
                  Loading pickup map...
                </div>
              }
            >
              <PickupLocationPage />
            </Suspense>
          }
        />

        <Route
          path="/onboarding/hours"
          element={
            <Suspense
              fallback={
                <div className="grid min-h-[100dvh] place-items-center bg-background text-sm text-muted-foreground">
                  Loading branch setup...
                </div>
              }
            >
              <OperatingHoursPage />
            </Suspense>
          }
        />

        <Route
          path="/workspace/today-preview"
          element={
            <Suspense
              fallback={
                <div className="grid min-h-[100dvh] place-items-center bg-background text-sm text-muted-foreground">
                  Loading Today...
                </div>
              }
            >
              <TodayPage gateway={todayPreviewGateway} />
            </Suspense>
          }
        />

        <Route
          path="/workspace/orders-preview"
          element={
            <Suspense
              fallback={
                <div className="grid min-h-[100dvh] place-items-center bg-background text-sm text-muted-foreground">
                  Loading Orders...
                </div>
              }
            >
              <OrdersPage gateway={ordersPreviewGateway} />
            </Suspense>
          }
        />

        <Route
          path="/workspace/catalog-preview"
          element={
            <Suspense
              fallback={
                <div className="grid min-h-[100dvh] place-items-center bg-background text-sm text-muted-foreground">
                  Loading Catalog...
                </div>
              }
            >
              <CatalogPage gateway={catalogPreviewGateway} />
            </Suspense>
          }
        />

        <Route
          path="*"
          element={
            <div className="min-h-screen bg-background text-foreground">
              <MainWorkspace />
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;




