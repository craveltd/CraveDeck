import {
  ArrowLeft,
  Check,
  LoaderCircle,
  MapPin,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

import type {
  PhoneLocationHandoffSession,
  PhoneLocationHandoffState,
} from "../services/phoneLocationHandoff";

type PhoneLocationHandoffPanelProps = {
  state: PhoneLocationHandoffState;
  session: PhoneLocationHandoffSession | null;
  message?: string;
  onBackToMap: () => void;
  onRetry: () => void;
};

export default function PhoneLocationHandoffPanel({
  state,
  session,
  message,
  onBackToMap,
  onRetry,
}: PhoneLocationHandoffPanelProps) {
  const canShowQr =
    session !== null &&
    (
      state === "WAITING_FOR_PHONE" ||
      state === "PHONE_LOCATING"
    );

  return (
    <div className="flex h-full w-full items-center justify-center bg-background px-6 py-10 sm:px-10 lg:px-14">
      <div className="w-full max-w-[470px]">
        <button
          type="button"
          onClick={onBackToMap}
          className="mb-10 inline-flex items-center gap-2 rounded-[10px] border border-detail bg-detail-surface px-3 py-2 text-xs font-semibold transition hover:border-detail-strong hover:bg-detail-surface-hover"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to map
        </button>

        <div className="mb-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-[10px] border border-detail bg-detail-surface px-3 py-2 text-xs font-semibold">
            <Smartphone className="h-4 w-4" />
            Phone precision
          </div>

          <h2 className="text-[36px] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-[42px]">
            Pinpoint it with your phone.
          </h2>

          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
            Scan this code on your phone. Crave will use the phone only to
            improve the pickup location, then bring you straight back to the
            map.
          </p>
        </div>

        {state === "PAIRING" && (
          <div className="flex items-center gap-3 rounded-[14px] border border-detail bg-detail-surface px-4 py-4">
            <LoaderCircle className="h-4 w-4 animate-spin" />

            <div>
              <p className="text-sm font-semibold">
                Preparing a secure link
              </p>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                This should only take a moment.
              </p>
            </div>
          </div>
        )}

        {canShowQr && session && (
          <div className="rounded-[18px] border border-detail-strong bg-detail-surface-selected p-5 shadow-[inset_0_1px_0_var(--detail-highlight)]">
            <div className="flex justify-center rounded-[14px] bg-white p-5">
              <QRCodeSVG
                value={session.phoneUrl}
                size={220}
                level="M"
                marginSize={0}
              />
            </div>

            <div className="mt-5 flex items-start gap-3">
              {state === "PHONE_LOCATING" ? (
                <LoaderCircle className="mt-0.5 h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <Smartphone className="mt-0.5 h-4 w-4 shrink-0" />
              )}

              <div>
                <p className="text-sm font-semibold">
                  {state === "PHONE_LOCATING"
                    ? "Phone connected"
                    : "Waiting for your phone"}
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {state === "PHONE_LOCATING"
                    ? "Confirm the rider entrance on your phone. This screen will return to the map automatically."
                    : "Open your camera, scan the code, then follow the short location check on your phone."}
                </p>
              </div>
            </div>
          </div>
        )}

        {state === "LOCATION_RECEIVED" && (
          <div className="rounded-[14px] border border-detail-strong bg-detail-surface-selected px-4 py-4 shadow-[inset_0_1px_0_var(--detail-highlight)]">
            <div className="flex items-start gap-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  Location received
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Returning to the map so you can confirm the exact rider
                  entrance.
                </p>
              </div>
            </div>
          </div>
        )}

        {(state === "EXPIRED" || state === "FAILED") && (
          <div className="rounded-[14px] border border-detail bg-detail-surface px-4 py-4">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

              <div className="flex-1">
                <p className="text-sm font-semibold">
                  {state === "EXPIRED"
                    ? "That code expired"
                    : "Phone handoff didn't complete"}
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {message ||
                    "Your existing pickup point is still safe. Try again or return to the map."}
                </p>

                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-4 inline-flex items-center gap-2 rounded-[10px] border border-detail-strong bg-detail-surface-selected px-3 py-2 text-xs font-semibold transition hover:bg-detail-surface-hover"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 rounded-[10px] border border-detail bg-detail-surface px-3 py-2 text-[11px] leading-5 text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          Better GPS precision does not automatically confirm the rider
          entrance.
        </div>
      </div>
    </div>
  );
}
