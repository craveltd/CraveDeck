import { create } from "zustand";
import { persist } from "zustand/middleware";

export type BranchLocationSource =
  | "address-search"
  | "device"
  | null;

export type Coordinates = {
  latitude: number;
  longitude: number;
  accuracyMeters?: number;
};

export type OperatingDay =
  | "MONDAY"
  | "TUESDAY"
  | "WEDNESDAY"
  | "THURSDAY"
  | "FRIDAY"
  | "SATURDAY"
  | "SUNDAY";

export type BranchOperatingScheduleEntry = {
  day: OperatingDay;
  isOpen: boolean;
  opensAt: string | null;
  closesAt: string | null;
};

type VendorOnboardingDraftData = {
  restaurantName: string;
  businessType: string;

  branchName: string;
  branchAddress: string;

  branchLocation: Coordinates | null;
  branchLocationSource: BranchLocationSource;

  pickupLocation: Coordinates | null;
  pickupInstructions: string;

  operatingSchedule:
    BranchOperatingScheduleEntry[];
};

type VendorOnboardingDraftState =
  VendorOnboardingDraftData & {
    setRestaurant: (details: {
      restaurantName: string;
      businessType: string;
    }) => void;

    setBranchIdentity: (details: {
      branchName: string;
      branchAddress: string;
    }) => void;

    setBranchLocation: (
      location: Coordinates,
      source: Exclude<
        BranchLocationSource,
        null
      >
    ) => void;

    clearBranchLocation: () => void;

    setPickupLocation: (
      location: Coordinates
    ) => void;

    setPickupInstructions: (
      instructions: string
    ) => void;

    setOperatingSchedule: (
      schedule:
        BranchOperatingScheduleEntry[]
    ) => void;

    reset: () => void;
  };

const initialState: VendorOnboardingDraftData = {
  restaurantName: "",
  businessType: "",

  branchName: "",
  branchAddress: "",

  branchLocation: null,
  branchLocationSource: null,

  pickupLocation: null,
  pickupInstructions: "",

  operatingSchedule: [],
};

export const useVendorOnboardingDraft =
  create<VendorOnboardingDraftState>()(
    persist(
      (set) => ({
        ...initialState,

        setRestaurant: ({
          restaurantName,
          businessType,
        }) =>
          set({
            restaurantName,
            businessType,
          }),

        setBranchIdentity: ({
          branchName,
          branchAddress,
        }) =>
          set({
            branchName,
            branchAddress,
          }),

        setBranchLocation: (
          location,
          source
        ) =>
          set({
            branchLocation: location,
            branchLocationSource: source,
          }),

        clearBranchLocation: () =>
          set({
            branchLocation: null,
            branchLocationSource: null,
          }),

        setPickupLocation: (
          pickupLocation
        ) =>
          set({
            pickupLocation,
          }),

        setPickupInstructions: (
          pickupInstructions
        ) =>
          set({
            pickupInstructions,
          }),

        setOperatingSchedule: (
          operatingSchedule
        ) =>
          set({
            operatingSchedule,
          }),

        reset: () =>
          set({
            ...initialState,
          }),
      }),
      {
        name:
          "crave-deck-vendor-onboarding-draft",

        version: 1,

        partialize: (state) => ({
          restaurantName:
            state.restaurantName,
          businessType:
            state.businessType,

          branchName:
            state.branchName,
          branchAddress:
            state.branchAddress,

          branchLocation:
            state.branchLocation,
          branchLocationSource:
            state.branchLocationSource,

          pickupLocation:
            state.pickupLocation,
          pickupInstructions:
            state.pickupInstructions,

          operatingSchedule:
            state.operatingSchedule,
        }),
      }
    )
  );
