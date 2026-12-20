import type {
  VendorOrderSummary,
  VendorOrdersGateway,
  VendorOrdersSnapshot,
} from "./ordersGateway";

let orders: VendorOrderSummary[] = [
  {
    orderId: "preview-order-4928",
    reference: "CRV-4928",
    placedAt: "2026-08-16T02:39:00+01:00",
    itemSummary: "Jollof Rice × 2 · Grilled Chicken · Chapman",
    offeringUnitCount: 4,
    lines: [
      {
        orderLineId: "line-4928-jollof",
        offeringId: "preview-jollof-rice",
        offeringName: "Jollof Rice",
        quantity: 2,
        components: [],
        selections: [],
      },
      {
        orderLineId: "line-4928-chicken",
        offeringId: "preview-grilled-chicken",
        offeringName: "Grilled Chicken",
        quantity: 1,
        components: [],
        selections: [],
      },
      {
        orderLineId: "line-4928-chapman",
        offeringId: "preview-chapman",
        offeringName: "Chapman",
        quantity: 1,
        components: [],
        selections: [],
      },
    ],
    decision: "AWAITING_VENDOR_DECISION",
    preparation: "NOT_STARTED",
    rider: {
      state: "UNASSIGNED",
    },
    actions: {
      canAccept: true,
      canReject: true,
      canStartPreparation: false,
      canMarkReady: false,
    },
  },
  {
    orderId: "preview-order-4921",
    reference: "CRV-4921",
    placedAt: "2026-08-16T02:28:00+01:00",
    itemSummary: "Chicken Shawarma × 2 · Malt",
    offeringUnitCount: 3,
    lines: [
      {
        orderLineId: "line-4921-shawarma",
        offeringId: "preview-chicken-shawarma",
        offeringName: "Chicken Shawarma",
        quantity: 2,
        components: [],
        selections: [],
      },
      {
        orderLineId: "line-4921-malt",
        offeringId: "preview-malt",
        offeringName: "Malt",
        quantity: 1,
        components: [],
        selections: [],
      },
    ],
    decision: "ACCEPTED",
    preparation: "PREPARING",
    rider: {
      state: "ASSIGNED",
      summary: "Rider arriving in about 7 min",
    },
    stations: [
      {
        stationId: "station-shawarma",
        stationName: "Shawarma",
        progress: "READY",
      },
      {
        stationId: "station-drinks",
        stationName: "Drinks",
        progress: "READY",
      },
    ],
    actions: {
      canAccept: false,
      canReject: false,
      canStartPreparation: false,
      canMarkReady: true,
    },
  },
  {
    orderId: "preview-order-4917",
    reference: "CRV-4917",
    placedAt: "2026-08-16T02:19:00+01:00",
    itemSummary: "Fried Rice · Turkey · Water",
    offeringUnitCount: 3,
    lines: [
      {
        orderLineId: "line-4917-rice",
        offeringId: "preview-fried-rice",
        offeringName: "Fried Rice",
        quantity: 1,
        components: [],
        selections: [],
      },
      {
        orderLineId: "line-4917-turkey",
        offeringId: "preview-turkey",
        offeringName: "Turkey",
        quantity: 1,
        components: [],
        selections: [],
      },
      {
        orderLineId: "line-4917-water",
        offeringId: "preview-water",
        offeringName: "Water",
        quantity: 1,
        components: [],
        selections: [],
      },
    ],
    decision: "ACCEPTED",
    preparation: "PREPARING",
    rider: {
      state: "ASSIGNED",
      summary: "Rider assigned",
    },
    stations: [
      {
        stationId: "station-main-kitchen",
        stationName: "Main Kitchen",
        progress: "READY",
      },
      {
        stationId: "station-drinks",
        stationName: "Drinks",
        progress: "PENDING",
      },
    ],
    actions: {
      canAccept: false,
      canReject: false,
      canStartPreparation: false,
      canMarkReady: false,
    },
  },
  {
    orderId: "preview-order-4909",
    reference: "CRV-4909",
    placedAt: "2026-08-16T02:06:00+01:00",
    itemSummary: "Egusi Soup · Pounded Yam × 2",
    offeringUnitCount: 3,
    lines: [
      {
        orderLineId: "line-4909-egusi",
        offeringId: "preview-egusi-soup",
        offeringName: "Egusi Soup",
        quantity: 1,
        components: [],
        selections: [],
      },
      {
        orderLineId: "line-4909-pounded-yam",
        offeringId: "preview-pounded-yam",
        offeringName: "Pounded Yam",
        quantity: 2,
        components: [],
        selections: [],
      },
    ],
    decision: "ACCEPTED",
    preparation: "READY_FOR_PICKUP",
    rider: {
      state: "ASSIGNED",
      summary: "Rider arriving",
    },
    actions: {
      canAccept: false,
      canReject: false,
      canStartPreparation: false,
      canMarkReady: false,
    },
  },
];

function buildSnapshot(): VendorOrdersSnapshot {
  return {
    awaitingDecision: orders.filter(
      (order) =>
        order.decision === "AWAITING_VENDOR_DECISION"
    ),
    preparing: orders.filter(
      (order) =>
        order.decision === "ACCEPTED" &&
        order.preparation === "PREPARING"
    ),
    readyForPickup: orders.filter(
      (order) =>
        order.preparation === "READY_FOR_PICKUP"
    ),
    recent: [],
  };
}

function replaceOrder(
  orderId: string,
  update: (
    order: VendorOrderSummary
  ) => VendorOrderSummary
) {
  orders = orders.map((order) =>
    order.orderId === orderId
      ? update(order)
      : order
  );
}

export const ordersPreviewGateway: VendorOrdersGateway = {
  async load() {
    return buildSnapshot();
  },

  async accept(orderId) {
    replaceOrder(orderId, (order) => ({
      ...order,
      decision: "ACCEPTED",
      preparation: "NOT_STARTED",
      actions: {
        canAccept: false,
        canReject: false,
        canStartPreparation: true,
        canMarkReady: false,
      },
    }));
  },

  async reject(orderId) {
    replaceOrder(orderId, (order) => ({
      ...order,
      decision: "REJECTED",
      actions: {
        canAccept: false,
        canReject: false,
        canStartPreparation: false,
        canMarkReady: false,
      },
    }));
  },

  async startPreparation(orderId) {
    replaceOrder(orderId, (order) => ({
      ...order,
      preparation: "PREPARING",
      actions: {
        ...order.actions,
        canStartPreparation: false,
        canMarkReady:
          !order.stations ||
          order.stations.every(
            (station) =>
              station.progress === "READY"
          ),
      },
    }));
  },

  async markReady(orderId) {
    replaceOrder(orderId, (order) => ({
      ...order,
      preparation: "READY_FOR_PICKUP",
      actions: {
        ...order.actions,
        canMarkReady: false,
      },
    }));
  },
};



