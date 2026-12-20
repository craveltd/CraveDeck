import type {
  Coordinates,
} from "../state/useVendorOnboardingDraft";

export type PhoneLocationHandoffState =
  | "IDLE"
  | "PAIRING"
  | "WAITING_FOR_PHONE"
  | "PHONE_LOCATING"
  | "LOCATION_RECEIVED"
  | "EXPIRED"
  | "FAILED";

export type PhoneLocationHandoffSession = {
  sessionId: string;
  phoneUrl: string;
  expiresAt: string;
};

export type PhoneLocationObservation = {
  location: Coordinates;
  confirmedAt: string;
};

export type PhoneLocationHandoffStatus =
  | {
      state: "WAITING_FOR_PHONE";
    }
  | {
      state: "PHONE_LOCATING";
    }
  | {
      state: "LOCATION_RECEIVED";
      observation: PhoneLocationObservation;
    }
  | {
      state: "EXPIRED";
    }
  | {
      state: "FAILED";
      message: string;
    };

export interface PhoneLocationHandoffGateway {
  createSession(): Promise<PhoneLocationHandoffSession>;

  getStatus(
    sessionId: string
  ): Promise<PhoneLocationHandoffStatus>;

  cancelSession(
    sessionId: string
  ): Promise<void>;
}
