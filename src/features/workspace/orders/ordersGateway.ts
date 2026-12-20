export type VendorOrderDecision =
  | "AWAITING_VENDOR_DECISION"
  | "ACCEPTED"
  | "REJECTED";

export type VendorOrderPreparation =
  | "NOT_STARTED"
  | "PREPARING"
  | "READY_FOR_PICKUP";

export type VendorOrderRiderState =
  | "UNASSIGNED"
  | "ASSIGNED"
  | "PICKED_UP";

export type VendorOrderStationProgress =
  | "PENDING"
  | "PREPARING"
  | "READY";

export type VendorOrderStationSummary = {
  stationId: string;
  stationName: string;
  progress: VendorOrderStationProgress;
};

export type VendorOrderOfferingMedia = {
  imageUrl: string;
  imageAlt: string;

  /**
   * Frozen/resolved visual framing supplied by the order
   * read model. Deck does not look up today's live Catalog
   * photograph to reinterpret an existing purchase.
   */
  focalPoint?: {
    x: number;
    y: number;
  };
};

export type VendorOrderOfferingComponent = {
  name: string;
  quantity: number;
};

export type VendorOrderOfferingSelection = {
  groupName: string;
  choiceName: string;
};

export type VendorOrderLineSummary = {
  orderLineId: string;

  /**
   * The Catalog Offering originally purchased when that
   * identity is available. Order rendering must not depend
   * on the current live offering still existing.
   */
  offeringId?: string;

  offeringName: string;
  quantity: number;

  /**
   * The hero identity of the purchased offering.
   *
   * A combo therefore displays its own complete-meal photo,
   * not a synthetic collage of its internal components.
   */
  heroMedia?: VendorOrderOfferingMedia;

  /**
   * Frozen component description useful for recognition
   * and later fulfilment presentation.
   */
  components: VendorOrderOfferingComponent[];

  /**
   * Customer selections frozen with the purchased offering.
   */
  selections: VendorOrderOfferingSelection[];
};

export type VendorOrderActions = {
  canAccept: boolean;
  canReject: boolean;
  canStartPreparation: boolean;
  canMarkReady: boolean;
};

export type VendorOrderSummary = {
  orderId: string;
  reference: string;
  placedAt: string;
  itemSummary: string;

  /**
   * Number of sellable offering units purchased.
   *
   * A combo containing rice + chicken + drink still counts
   * as one when the customer bought one combo.
   */
  offeringUnitCount: number;

  /**
   * Customer-facing purchased offerings.
   * Internal components do not become independent order lines.
   */
  lines: VendorOrderLineSummary[];

  decision: VendorOrderDecision;
  preparation: VendorOrderPreparation;

  rider: {
    state: VendorOrderRiderState;
    summary?: string;
  };

  stations?: VendorOrderStationSummary[];

  actions: VendorOrderActions;
};

export type VendorOrdersSnapshot = {
  awaitingDecision: VendorOrderSummary[];
  preparing: VendorOrderSummary[];
  readyForPickup: VendorOrderSummary[];
  recent: VendorOrderSummary[];
};

export interface VendorOrdersGateway {
  load(): Promise<VendorOrdersSnapshot>;

  accept(orderId: string): Promise<void>;
  reject(orderId: string, reason: string): Promise<void>;
  startPreparation(orderId: string): Promise<void>;
  markReady(orderId: string): Promise<void>;
}


