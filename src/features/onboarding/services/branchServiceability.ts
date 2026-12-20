import type {
  Coordinates,
} from "../state/useVendorOnboardingDraft";

export type BranchServiceabilityDecision =
  | "SERVICEABLE"
  | "OUTSIDE_SERVICE_AREA"
  | "REVIEW_REQUIRED";

export type BranchServiceabilityReason =
  | "COVERAGE_CONFIRMED"
  | "OUTSIDE_CURRENT_COVERAGE"
  | "MANUAL_REVIEW_REQUIRED";

export type BranchServiceabilityAssessment = {
  decision: BranchServiceabilityDecision;

  reason: BranchServiceabilityReason;

  checkedLocation: Coordinates;

  checkedAt: string;

  userActionRequired: boolean;

  canContinueOnboarding: boolean;
};

export type BranchServiceabilityRequest = {
  pickupLocation: Coordinates;
};

export interface BranchServiceabilityGateway {
  assess(
    request: BranchServiceabilityRequest
  ): Promise<BranchServiceabilityAssessment>;
}

export type BranchServiceabilityRequestState =
  | "IDLE"
  | "CHECKING"
  | "RESOLVED"
  | "FAILED";
