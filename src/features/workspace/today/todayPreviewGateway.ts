import type {
  TodayGateway,
  TodaySnapshot,
} from "./todayGateway";

const previewTodaySnapshot: TodaySnapshot = {
  branch: {
    branchId: "preview-uyo-plaza",
    branchName: "Uyo Plaza",
    canReceiveOrders: true,
    operatingLabel: "Open",
  },
  awaitingDecisionCount: 1,
  preparingCount: 9,
  readyForPickupCount: 2,
  ridersInboundCount: 3,
  attentionOrders: [
    {
      orderId: "preview-order-4821",
      reference: "CRV-4821",
      placedAt: "2026-08-16T00:58:00+01:00",
      itemSummary: "Jollof Rice × 2 · Grilled Chicken",
      itemCount: 3,
      attention: "AWAITING_VENDOR_DECISION",
    },
  ],
  activeOrders: [
    {
      orderId: "preview-order-4818",
      reference: "CRV-4818",
      placedAt: "2026-08-16T00:48:00+01:00",
      itemSummary: "Chicken Shawarma × 2",
      itemCount: 2,
      attention: null,
      preparationEstimateMinutes: 6,
    },
    {
      orderId: "preview-order-4812",
      reference: "CRV-4812",
      placedAt: "2026-08-16T00:41:00+01:00",
      itemSummary: "Jollof Rice · Grilled Chicken",
      itemCount: 2,
      attention: "READY_FOR_PICKUP",
      riderSummary: "Rider arriving",
    },
    {
      orderId: "preview-order-4807",
      reference: "CRV-4807",
      placedAt: "2026-08-16T00:34:00+01:00",
      itemSummary: "Fried Rice × 2 · Turkey",
      itemCount: 3,
      attention: null,
      preparationEstimateMinutes: 11,
    },
  ],
};

export const todayPreviewGateway: TodayGateway = {
  async load() {
    return previewTodaySnapshot;
  },
};
