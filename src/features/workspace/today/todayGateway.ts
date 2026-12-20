export type TodayOrderAttention =
  | "AWAITING_VENDOR_DECISION"
  | "PREPARATION_NEEDS_ATTENTION"
  | "READY_FOR_PICKUP";

export type TodayOrderSummary = {
  orderId: string;
  reference: string;
  placedAt: string;
  itemSummary: string;
  itemCount: number;
  attention: TodayOrderAttention | null;
  preparationEstimateMinutes?: number;
  riderSummary?: string;
};

export type TodayBranchSummary = {
  branchId: string;
  branchName: string;
  canReceiveOrders: boolean;
  operatingLabel: string;
};

export type TodaySnapshot = {
  branch: TodayBranchSummary;
  awaitingDecisionCount: number;
  preparingCount: number;
  readyForPickupCount: number;
  ridersInboundCount: number;
  attentionOrders: TodayOrderSummary[];
  activeOrders: TodayOrderSummary[];
};

export interface TodayGateway {
  load(): Promise<TodaySnapshot>;
}
