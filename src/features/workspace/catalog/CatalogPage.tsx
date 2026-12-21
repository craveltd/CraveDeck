import { RevealText } from "../../../design-system/motion/Motion";
import {
  AlertCircle,
  Check,
  ChevronRight,
  ImagePlus,
  Layers3,
  RefreshCw,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import WorkspaceShell from "../shell/WorkspaceShell";
import type {
  CatalogGateway,
  CatalogOfferingSummary,
  CatalogSnapshot,
} from "./catalogGateway";
import {
  deletePreviewCatalogOfferingDraft,
  loadPreviewCatalogOfferingDraft,
  savePreviewCatalogOfferingDraft,
} from "./catalogPreviewMediaStore";


type CatalogPageProps = {
  gateway: CatalogGateway;
  branchName?: string;
  operatingLabel?: string;
  canReceiveOrders?: boolean;
};

function money(
  amountMinor: number,
  currencyCode: string
) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(amountMinor / 100);
}

function OfferingMediaSurface({
  offering,
  uploading,
  onUpload,
}: {
  offering: CatalogOfferingSummary;
  uploading: boolean;
  onUpload: (
    offering: CatalogOfferingSummary,
    file: File
  ) => Promise<void>;
}) {
  const [imageFailed, setImageFailed] =
    useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [offering.heroMedia?.imageUrl]);

  const hasImage =
    Boolean(offering.heroMedia?.imageUrl) &&
    !imageFailed;

  const objectPosition =
    offering.heroMedia?.focalPoint
      ? `${offering.heroMedia.focalPoint.x * 100}% ${offering.heroMedia.focalPoint.y * 100}%`
      : "50% 50%";

  async function chooseFile(
    file: File | undefined
  ) {
    if (!file) {
      return;
    }

    await onUpload(
      offering,
      file
    );
  }

  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-[16px] bg-[var(--crave-black)]">
      {hasImage &&
      offering.heroMedia ? (
        <>
          <img
            src={
              offering.heroMedia.imageUrl
            }
            alt={
              offering.heroMedia.alt
            }
            onError={() =>
              setImageFailed(true)
            }
            className="h-full w-full scale-[1.015] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            style={{
              objectPosition,
            }}
          />

          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0_/_0.04)_30%,rgb(0_0_0_/_0.58)_100%)]" />
        </>
      ) : (
        <div className="absolute inset-0 overflow-hidden bg-[var(--crave-black)] text-white">
          <div
            className="absolute inset-0 opacity-[0.13]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 18% 22%, white 0, transparent 22%), radial-gradient(circle at 82% 78%, white 0, transparent 28%)",
            }}
          />

          <div className="absolute -right-12 -top-10 h-52 w-52 rounded-full border border-white/10" />
          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full border border-white/10" />

          <div className="relative flex h-full flex-col justify-between p-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55">
                Your food belongs here
              </span>

              <ImagePlus
                className="h-5 w-5 text-white/60"
                strokeWidth={1.5}
              />
            </div>

            <div>
              <p className="max-w-[85%] font-serif text-[30px] font-semibold leading-[0.96] tracking-[-0.045em]">
                {offering.name}
              </p>

              <p className="mt-3 max-w-[250px] text-xs leading-5 text-white/55">
                Add the photograph customers
                should remember.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="absolute left-4 top-4 flex items-center gap-2">
        <span className="rounded-[7px] bg-black/55 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-md">
          {offering.kind === "BUNDLE"
            ? "Combo / meal"
            : "Single"}
        </span>

        {offering.availability ===
          "AVAILABLE" && (
          <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-white/90 px-2.5 py-1.5 text-[10px] font-semibold text-black backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--success)]" />
            Available
          </span>
        )}
      </div>

      {hasImage && (
        <div className="absolute bottom-5 left-5 right-5">
          <p className="font-serif text-[26px] font-semibold leading-none tracking-[-0.035em] text-white drop-shadow-sm">
            {offering.name}
          </p>

          <p className="mt-2 text-sm font-semibold text-white/90">
            {money(
              offering.priceMinor,
              offering.currencyCode
            )}
          </p>
        </div>
      )}

      <label className="absolute bottom-4 right-4 cursor-pointer">
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={uploading}
          onChange={(event) => {
            const file =
              event.currentTarget
                .files?.[0];

            event.currentTarget.value =
              "";

            void chooseFile(file);
          }}
        />

        <span className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-white/20 bg-black/55 px-3 text-[11px] font-semibold text-white backdrop-blur-md transition-[background-color,transform] duration-150 hover:bg-black/70 active:translate-y-px">
          <ImagePlus
            className="h-3.5 w-3.5"
            strokeWidth={1.7}
          />

          {uploading
            ? "Working..."
            : "Add photo"}
        </span>
      </label>
    </div>
  );
}

function OfferingMediaCollection({
  offering,
  busy,
  onSetPrimary,
  onRemoveMedia,
}: {
  offering: CatalogOfferingSummary;
  busy: boolean;

  onSetPrimary: (
    offering: CatalogOfferingSummary,
    mediaId: string
  ) => Promise<void>;

  onRemoveMedia: (
    offering: CatalogOfferingSummary,
    mediaId: string
  ) => Promise<void>;
}) {
  const [selectedMediaId, setSelectedMediaId] =
    useState<string | null>(null);

  const media =
    offering.media?.length
      ? offering.media
      : offering.heroMedia
        ? [offering.heroMedia]
        : [];

  if (!media.length) {
    return null;
  }

  const primaryMediaId =
    offering.primaryMediaId ??
    offering.heroMedia?.mediaId ??
    media[0]?.mediaId;

  const selectedMedia =
    selectedMediaId
      ? media.find(
          (candidate) =>
            candidate.mediaId ===
            selectedMediaId
        )
      : undefined;

  return (
    <div className="px-2 pt-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {media.map((item) => {
          const isPrimary =
            item.mediaId ===
            primaryMediaId;

          const isSelected =
            item.mediaId ===
            selectedMediaId;

          const objectPosition =
            item.focalPoint
              ? `${item.focalPoint.x * 100}% ${item.focalPoint.y * 100}%`
              : "50% 50%";

          return (
            <button
              key={item.mediaId}
              type="button"
              disabled={busy}
              onClick={() =>
                setSelectedMediaId(
                  isSelected
                    ? null
                    : item.mediaId
                )
              }
              className={[
                "group/media relative h-14 w-[74px] shrink-0 overflow-hidden rounded-[9px] border bg-[var(--detail-surface)] transition-[border-color,opacity,transform] duration-150 disabled:opacity-50",
                isSelected
                  ? "border-[var(--crave-black)]"
                  : "border-[var(--crave-silver-200)] hover:border-[var(--crave-silver-400)]",
              ].join(" ")}
              aria-label={
                isPrimary
                  ? `Primary photo for ${offering.name}`
                  : `Supporting photo for ${offering.name}`
              }
            >
              <img
                src={item.imageUrl}
                alt=""
                className="h-full w-full object-cover transition-transform duration-300 group-hover/media:scale-[1.035]"
                style={{
                  objectPosition,
                }}
              />

              {isPrimary && (
                <span className="absolute bottom-1 left-1 rounded-[5px] bg-black/70 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                  Primary
                </span>
              )}
            </button>
          );
        })}
      </div>

      {selectedMedia && (
        <div className="mt-2 flex min-h-10 items-center justify-between gap-4 rounded-[9px] border border-[var(--detail-border)] bg-[var(--detail-surface)] px-3 py-2">
          <p className="text-[11px] font-medium text-[var(--crave-silver-600)]">
            {selectedMedia.mediaId ===
            primaryMediaId
              ? "Primary photograph"
              : "Supporting photograph"}
          </p>

          <div className="flex shrink-0 items-center gap-1">
            {selectedMedia.mediaId !==
              primaryMediaId && (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void onSetPrimary(
                    offering,
                    selectedMedia.mediaId
                  )
                }
                className="rounded-[7px] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--crave-black)] transition-colors duration-150 hover:bg-white disabled:opacity-40"
              >
                Make primary
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void onRemoveMedia(
                  offering,
                  selectedMedia.mediaId
                )
              }
              className="rounded-[7px] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--crave-silver-600)] transition-colors duration-150 hover:bg-white hover:text-[var(--crave-black)] disabled:opacity-40"
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function OfferingStructure({
  offering,
}: {
  offering: CatalogOfferingSummary;
}) {
  if (
    offering.kind !== "BUNDLE"
  ) {
    return (
      <div className="flex items-center gap-2 text-xs text-[var(--crave-silver-600)]">
        <UtensilsCrossed
          className="h-3.5 w-3.5"
          strokeWidth={1.7}
        />

        Sold as one menu offering
      </div>
    );
  }

  if (
    offering.components.length > 0
  ) {
    return (
      <div className="rounded-[10px] border border-[var(--detail-border)] bg-[var(--detail-surface)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Layers3
            className="h-3.5 w-3.5"
            strokeWidth={1.7}
          />

          <span className="text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--crave-silver-600)]">
            One meal ·{" "}
            {offering.components.length}{" "}
            parts
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-5 text-[var(--crave-silver-700)]">
          {offering.components
            .map(
              (component) =>
                `${component.name}${component.quantity > 1 ? ` ×${component.quantity}` : ""}`
            )
            .join(" · ")}
        </p>
      </div>
    );
  }

  if (
    offering.choiceGroups.length > 0
  ) {
    return (
      <div className="rounded-[10px] border border-[var(--detail-border)] bg-[var(--detail-surface)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles
            className="h-3.5 w-3.5"
            strokeWidth={1.7}
          />

          <span className="text-[10px] font-semibold uppercase tracking-[0.09em] text-[var(--crave-silver-600)]">
            Configurable meal
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-[var(--crave-silver-700)]">
          {offering.choiceGroups
            .map(
              (group) =>
                group.name
            )
            .join(" · ")}
        </p>
      </div>
    );
  }

  return null;
}

function OfferingCard({
  offering,
  uploading,
  changingAvailability,
  onUpload,
  onSetPrimary,
  onRemoveMedia,
  onAvailabilityChange,
}: {
  offering: CatalogOfferingSummary;
  uploading: boolean;
  changingAvailability: boolean;
  onUpload: (
    offering: CatalogOfferingSummary,
    file: File
  ) => Promise<void>;

  onSetPrimary: (
    offering: CatalogOfferingSummary,
    mediaId: string
  ) => Promise<void>;

  onRemoveMedia: (
    offering: CatalogOfferingSummary,
    mediaId: string
  ) => Promise<void>;

  onAvailabilityChange: (
    offering: CatalogOfferingSummary
  ) => Promise<void>;
}) {
  return (
    <article className="rounded-[18px] border border-[var(--crave-silver-200)] bg-white p-3">
      <OfferingMediaSurface
        offering={offering}
        uploading={uploading}
        onUpload={onUpload}
      />

      <OfferingMediaCollection
        offering={offering}
        busy={uploading}
        onSetPrimary={onSetPrimary}
        onRemoveMedia={onRemoveMedia}
      />

      <div className="px-2 pb-2 pt-5">
        <div className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            {!offering.heroMedia && (
              <>
                <h3 className="font-serif text-[22px] font-semibold tracking-[-0.03em]">
                  {offering.name}
                </h3>

                <p className="mt-1.5 text-sm font-semibold">
                  {money(
                    offering.priceMinor,
                    offering.currencyCode
                  )}
                </p>
              </>
            )}

            <p className={[
              "text-[11px] font-semibold uppercase tracking-[0.07em] text-[var(--crave-silver-500)]",
              offering.heroMedia
                ? ""
                : "mt-3",
            ].join(" ")}>
              {offering.categoryName}
            </p>
          </div>

          <button
            type="button"
            disabled={
              changingAvailability
            }
            onClick={() =>
              void onAvailabilityChange(
                offering
              )
            }
            className={[
              "shrink-0 rounded-[8px] border px-3 py-2 text-[11px] font-semibold transition-[background-color,border-color] duration-150 disabled:opacity-40",
              offering.availability ===
              "AVAILABLE"
                ? "border-[var(--crave-silver-200)] bg-white hover:bg-[var(--detail-surface)]"
                : "border-[var(--crave-black)] bg-[var(--crave-black)] text-white",
            ].join(" ")}
          >
            {changingAvailability
              ? "Updating..."
              : offering.availability ===
                  "AVAILABLE"
                ? "Make unavailable"
                : "Make available"}
          </button>
        </div>

        {offering.description && (
          <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-[var(--crave-silver-600)]">
            {offering.description}
          </p>
        )}

        <div className="mt-4">
          <OfferingStructure
            offering={offering}
          />
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--crave-silver-200)] pt-4">
          <div className="text-[11px] text-[var(--crave-silver-500)]">
            {offering.fulfilmentStation
              ? offering
                  .fulfilmentStation
                  .stationName
              : offering
                  .preparationEstimateMinutes
                ? `About ${offering.preparationEstimateMinutes} min`
                : "Menu offering"}
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 text-xs font-semibold"
          >
            Edit offering

            <ChevronRight
              className="h-3.5 w-3.5"
              strokeWidth={1.8}
            />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function CatalogPage({
  gateway,
  branchName = "Uyo Plaza",
  operatingLabel = "Open",
  canReceiveOrders = true,
}: CatalogPageProps) {
  const [snapshot, setSnapshot] =
    useState<CatalogSnapshot | null>(
      null
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [activeCategory, setActiveCategory] =
    useState("all");

  const [
    isAddOfferingOpen,
    setIsAddOfferingOpen,
  ] = useState(false);

  const [
    newOfferingKind,
    setNewOfferingKind,
  ] = useState<
    "SINGLE" | "BUNDLE" | null
  >(null);

  const [
    newOfferingStage,
    setNewOfferingStage,
  ] = useState<
    "TYPE" | "BASICS" | "DETAILS" | "MEAL_STRUCTURE" | "FIXED_CONTENTS"
  >("TYPE");

  const [
    draftMealStructure,
    setDraftMealStructure,
  ] = useState<
    "FIXED" | "CUSTOMISABLE" | null
  >(null);

  const [
    draftFixedComponents,
    setDraftFixedComponents,
  ] = useState<Array<{
    draftComponentId: string;
    sourceOfferingId?: string;
    name: string;
    quantity: number;
  }>>([]);

  const [
    draftOfferingName,
    setDraftOfferingName,
  ] = useState("");

  const [
    draftCategoryId,
    setDraftCategoryId,
  ] = useState("");

  /**
   * Vendor enters whole Naira.
   * Minor-unit conversion happens only at
   * the createOffering() boundary later.
   */
  const [
    draftPriceDigits,
    setDraftPriceDigits,
  ] = useState("");

  /**
   * Local preview only until an offeringId exists.
   */
  const [
    draftDescription,
    setDraftDescription,
  ] = useState("");

  const [
    draftPreparationMinutes,
    setDraftPreparationMinutes,
  ] = useState("");

  const [
    draftPhotoFile,
    setDraftPhotoFile,
  ] = useState<File | null>(null);

  const [
    draftPhotoUrl,
    setDraftPhotoUrl,
  ] = useState<string | null>(null);

  const [
    draftRecoveryReady,
    setDraftRecoveryReady,
  ] = useState(false);

  const [uploadingOfferingId, setUploadingOfferingId] =
    useState<string | null>(null);

  const [
    changingAvailabilityId,
    setChangingAvailabilityId,
  ] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (draftPhotoUrl) {
        URL.revokeObjectURL(
          draftPhotoUrl
        );
      }
    };
  }, [draftPhotoUrl]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const storedDraft =
          await loadPreviewCatalogOfferingDraft();

        if (
          cancelled ||
          !storedDraft
        ) {
          return;
        }

        setNewOfferingKind(
          storedDraft.kind
        );

        setNewOfferingStage(
          storedDraft.stage
        );
        setDraftMealStructure(
          storedDraft.mealStructure ?? null
        );

        setDraftFixedComponents(
          storedDraft.fixedComponents ?? []
        );


        setDraftOfferingName(
          storedDraft.name
        );

        setDraftCategoryId(
          storedDraft.categoryId
        );

        setDraftPriceDigits(
          storedDraft.priceDigits
        );

        setDraftDescription(
          storedDraft.description
        );

        setDraftPreparationMinutes(
          storedDraft.preparationMinutes
        );

        if (storedDraft.photo) {
          const restoredFile =
            new File(
              [storedDraft.photo.blob],
              storedDraft.photo.name,
              {
                type:
                  storedDraft.photo.type,
                lastModified:
                  storedDraft.photo.lastModified,
              }
            );

          setDraftPhotoFile(
            restoredFile
          );

          setDraftPhotoUrl(
            URL.createObjectURL(
              restoredFile
            )
          );
        }

        setIsAddOfferingOpen(true);
      } catch {
        // Recovery must never prevent Catalog
        // itself from loading.
      } finally {
        if (!cancelled) {
          setDraftRecoveryReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (
      !draftRecoveryReady ||
      !isAddOfferingOpen
    ) {
      return;
    }

    const saveTimer =
      window.setTimeout(() => {
        void savePreviewCatalogOfferingDraft({
          draftId: "active-offering",
          kind: newOfferingKind,
          stage: newOfferingStage,
          mealStructure: draftMealStructure,
          fixedComponents: draftFixedComponents,
          name: draftOfferingName,
          categoryId: draftCategoryId,
          priceDigits: draftPriceDigits,
          description: draftDescription,
          preparationMinutes:
            draftPreparationMinutes,
          photo: draftPhotoFile
            ? {
                blob: draftPhotoFile,
                name: draftPhotoFile.name,
                type: draftPhotoFile.type,
                lastModified:
                  draftPhotoFile.lastModified,
              }
            : undefined,
          updatedAt: Date.now(),
        }).catch(() => {
          // The editor stays usable if preview
          // recovery persistence is unavailable.
        });
      }, 250);

    return () => {
      window.clearTimeout(saveTimer);
    };
  }, [
    draftRecoveryReady,
    isAddOfferingOpen,
    newOfferingKind,
    newOfferingStage,
    draftMealStructure,
    draftFixedComponents,
    draftOfferingName,
    draftCategoryId,
    draftPriceDigits,
    draftDescription,
    draftPreparationMinutes,
    draftPhotoFile,
  ]);

  function resetNewOfferingDraft() {
    setNewOfferingKind(null);
    setNewOfferingStage("TYPE");
    setDraftMealStructure(null);
    setDraftFixedComponents([]);
    setDraftOfferingName("");
    setDraftCategoryId("");
    setDraftPriceDigits("");
    setDraftDescription("");
    setDraftPreparationMinutes("");
    setDraftPhotoFile(null);
    setDraftPhotoUrl(null);
  }

  async function discardNewOfferingDraft() {
    setDraftRecoveryReady(false);
    setIsAddOfferingOpen(false);

    try {
      await deletePreviewCatalogOfferingDraft();
    } finally {
      resetNewOfferingDraft();
      setDraftRecoveryReady(true);
    }
  }

  const loadCatalog =
    useCallback(async () => {
      setIsLoading(true);
      setError("");

      try {
        setSnapshot(
          await gateway.load()
        );
      } catch {
        setSnapshot(null);
        setError(
          "Catalog couldn't refresh. Your menu has not been changed."
        );
      } finally {
        setIsLoading(false);
      }
    }, [gateway]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const visibleOfferings =
    useMemo(() => {
      if (!snapshot) {
        return [];
      }

      if (
        activeCategory === "all"
      ) {
        return snapshot.offerings;
      }

      return snapshot.offerings.filter(
        (offering) =>
          offering.categoryId ===
          activeCategory
      );
    }, [
      activeCategory,
      snapshot,
    ]);

  const photographedCount =
    snapshot?.offerings.filter(
      (offering) =>
        Boolean(offering.heroMedia)
    ).length ?? 0;

  const bundleCount =
    snapshot?.offerings.filter(
      (offering) =>
        offering.kind === "BUNDLE"
    ).length ?? 0;

  const unavailableCount =
    snapshot?.offerings.filter(
      (offering) =>
        offering.availability ===
        "UNAVAILABLE"
    ).length ?? 0;

  async function uploadPhoto(
    offering: CatalogOfferingSummary,
    file: File
  ) {
    setUploadingOfferingId(
      offering.offeringId
    );
    setError("");

    try {
      await gateway.uploadMedia(
        offering.offeringId,
        {
          file,
          alt: offering.name,
          focalPoint: {
            x: 0.5,
            y: 0.5,
          },
        }
      );

      setSnapshot(
        await gateway.load()
      );
    } catch {
      setError(
        `The photo for ${offering.name} couldn't be saved. Nothing else changed.`
      );
    } finally {
      setUploadingOfferingId(
        null
      );
    }
  }

  async function setPrimaryPhoto(
    offering: CatalogOfferingSummary,
    mediaId: string
  ) {
    setUploadingOfferingId(
      offering.offeringId
    );

    setError("");

    try {
      await gateway.setPrimaryMedia(
        offering.offeringId,
        mediaId
      );

      setSnapshot(
        await gateway.load()
      );
    } catch {
      setError(
        `The primary photo for ${offering.name} couldn't be changed. Nothing else changed.`
      );
    } finally {
      setUploadingOfferingId(
        null
      );
    }
  }

  async function removePhoto(
    offering: CatalogOfferingSummary,
    mediaId: string
  ) {
    setUploadingOfferingId(
      offering.offeringId
    );

    setError("");

    try {
      await gateway.removeMedia(
        offering.offeringId,
        mediaId
      );

      setSnapshot(
        await gateway.load()
      );
    } catch {
      setError(
        `That photo couldn't be removed from ${offering.name}. Nothing else changed.`
      );
    } finally {
      setUploadingOfferingId(
        null
      );
    }
  }

  async function toggleAvailability(
    offering: CatalogOfferingSummary
  ) {
    setChangingAvailabilityId(
      offering.offeringId
    );
    setError("");

    try {
      await gateway.setAvailability(
        offering.offeringId,
        offering.availability ===
          "AVAILABLE"
          ? "UNAVAILABLE"
          : "AVAILABLE"
      );

      setSnapshot(
        await gateway.load()
      );
    } catch {
      setError(
        `${offering.name} couldn't be updated. Its current availability was preserved.`
      );
    } finally {
      setChangingAvailabilityId(
        null
      );
    }
  }

  if (isLoading) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-white">
        <div className="flex items-center gap-3 text-sm font-medium text-[var(--crave-silver-600)]">
          <RefreshCw
            className="h-4 w-4 animate-spin"
            strokeWidth={1.8}
          />
          Getting your menu ready.
        </div>
      </main>
    );
  }

  if (!snapshot) {
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-white px-6">
        <div className="max-w-sm">
          <AlertCircle
            className="h-5 w-5"
            strokeWidth={1.8}
          />

          <h1 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
            Catalog didn't refresh.
          </h1>

          <p className="mt-2 text-sm leading-6 text-[var(--crave-silver-600)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              void loadCatalog()
            }
            className="mt-6 h-11 bg-[var(--crave-black)] px-5 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <WorkspaceShell
      active="catalog"
      branchName={branchName}
      operatingLabel={operatingLabel}
      canReceiveOrders={
        canReceiveOrders
      }
      notificationCount={3}
      profileInitials="VO"
    >
      <main className="px-8 pb-14 pt-8 lg:px-12 xl:px-14">
        <div className="mx-auto max-w-[1380px]">
          <section className="flex items-end justify-between gap-8">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[var(--crave-silver-600)]">
                Catalog
              </p>

              <RevealText as="h1" className="mt-2 max-w-[850px] font-serif text-[50px] font-semibold leading-[1.01] tracking-[-0.048em] lg:text-[58px]" text="Make the menu unmistakably yours." />

              <p className="crave-fade-late mt-3 max-w-[660px] text-[15px] leading-6 text-[var(--crave-silver-600)]">
                Singles, delicacies and complete
                meals stay visually recognizable
                everywhere Crave uses them.
              </p>
            </div>

            <button
              type="button"
              disabled={isAddOfferingOpen}
              onClick={() => {
                setIsAddOfferingOpen(true);
                resetNewOfferingDraft();
              }}
              className="mb-1 inline-flex h-12 shrink-0 items-center gap-3 rounded-[9px] bg-[var(--crave-black)] px-5 text-sm font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:translate-y-px"
            >
              <span className="text-[18px] font-light leading-none">
                +
              </span>

              Add offering
            </button>
          </section>


          {isAddOfferingOpen &&
            newOfferingStage === "TYPE" && (
            <section className="mt-7 overflow-hidden rounded-[16px] border border-[var(--crave-silver-200)] bg-white">
              <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                <div className="border-b border-[var(--crave-silver-200)] bg-[var(--crave-black)] p-8 text-white lg:border-b-0 lg:border-r">
                  <div className="flex h-full min-h-[290px] flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                        New offering
                      </p>

                      <h2 className="mt-5 max-w-[390px] font-serif text-[38px] font-semibold leading-[0.98] tracking-[-0.045em]">
                        What are you putting on the menu?
                      </h2>

                      <p className="mt-5 max-w-[360px] text-sm leading-6 text-white/55">
                        Start with what the customer
                        actually chooses. We will only
                        reveal more structure when this
                        offering needs it.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsAddOfferingOpen(false);
                        void discardNewOfferingDraft();
                      }}
                      className="mt-8 w-fit text-xs font-semibold text-white/55 transition-colors duration-150 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                <div className="p-7 lg:p-8">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--crave-silver-500)]">
                    Choose the shape
                  </p>

                  <div className="mt-5 grid gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setNewOfferingKind("SINGLE")
                      }
                      className={[
                        "group flex min-h-[132px] items-center justify-between gap-8 rounded-[13px] border p-6 text-left transition-[border-color,background-color,transform] duration-150 active:translate-y-px",
                        newOfferingKind === "SINGLE"
                          ? "border-[var(--crave-black)] bg-[var(--detail-surface)]"
                          : "border-[var(--crave-silver-200)] bg-white hover:border-[var(--crave-silver-400)]",
                      ].join(" ")}
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-serif text-[25px] font-semibold tracking-[-0.03em]">
                            Single offering
                          </span>

                          {newOfferingKind ===
                            "SINGLE" && (
                            <span className="rounded-full bg-[var(--crave-black)] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white">
                              Selected
                            </span>
                          )}
                        </div>

                        <p className="mt-2 max-w-[480px] text-sm leading-6 text-[var(--crave-silver-600)]">
                          One thing customers choose
                          and buy — shawarma, soup,
                          drinks, rice, pastries and
                          everything in between.
                        </p>
                      </div>

                      <span className="shrink-0 text-[24px] font-light text-[var(--crave-silver-400)]">
                        →
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setNewOfferingKind("BUNDLE")
                      }
                      className={[
                        "group flex min-h-[132px] items-center justify-between gap-8 rounded-[13px] border p-6 text-left transition-[border-color,background-color,transform] duration-150 active:translate-y-px",
                        newOfferingKind === "BUNDLE"
                          ? "border-[var(--crave-black)] bg-[var(--detail-surface)]"
                          : "border-[var(--crave-silver-200)] bg-white hover:border-[var(--crave-silver-400)]",
                      ].join(" ")}
                    >
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-serif text-[25px] font-semibold tracking-[-0.03em]">
                            Combo / meal
                          </span>

                          {newOfferingKind ===
                            "BUNDLE" && (
                            <span className="rounded-full bg-[var(--crave-black)] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white">
                              Selected
                            </span>
                          )}
                        </div>

                        <p className="mt-2 max-w-[480px] text-sm leading-6 text-[var(--crave-silver-600)]">
                          Several parts customers buy
                          together as one offering —
                          fixed or configurable.
                        </p>
                      </div>

                      <span className="shrink-0 text-[24px] font-light text-[var(--crave-silver-400)]">
                        →
                      </span>
                    </button>
                  </div>

                  <div className="mt-6 flex min-h-12 items-center justify-between border-t border-[var(--crave-silver-200)] pt-5">
                    <p className="text-xs text-[var(--crave-silver-500)]">
                      {newOfferingKind === "SINGLE"
                        ? "Single offering selected."
                        : newOfferingKind === "BUNDLE"
                          ? "Combo / meal selected."
                          : "Choose one to continue."}
                    </p>

                    <button
                      type="button"
                      disabled={!newOfferingKind}
                      onClick={() =>
                        setNewOfferingStage(
                          "BASICS"
                        )
                      }
                      className="inline-flex h-10 items-center rounded-[8px] bg-[var(--crave-black)] px-4 text-xs font-semibold text-white transition-[opacity,transform] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-25"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}


          {isAddOfferingOpen &&
            newOfferingStage === "BASICS" &&
            newOfferingKind && (
              <section className="mt-7 overflow-hidden rounded-[16px] border border-[var(--crave-silver-200)] bg-white">
                <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                  <div className="border-b border-[var(--crave-silver-200)] bg-[var(--crave-black)] p-8 text-white lg:border-b-0 lg:border-r">
                    <div className="flex h-full min-h-[500px] flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                            New offering
                          </p>

                          <span className="rounded-full border border-white/15 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white/55">
                            {newOfferingKind ===
                            "SINGLE"
                              ? "Single"
                              : "Combo / meal"}
                          </span>
                        </div>

                        <h2 className="mt-6 max-w-[390px] font-serif text-[40px] font-semibold leading-[0.97] tracking-[-0.045em]">
                          Make it recognizable.
                        </h2>

                        <p className="mt-5 max-w-[360px] text-sm leading-6 text-white/55">
                          Give customers the few things
                          they need to understand this
                          offering immediately.
                        </p>

                        <div className="mt-9 border-t border-white/10 pt-5">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-white/35">
                            Right now
                          </p>

                          <div className="mt-3 grid gap-2 text-xs text-white/55">
                            <span>Photograph</span>
                            <span>Name</span>
                            <span>Category</span>
                            <span>Selling price</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-10 flex items-center gap-5">
                        <button
                          type="button"
                          onClick={() =>
                            setNewOfferingStage(
                              "TYPE"
                            )
                          }
                          className="text-xs font-semibold text-white/55 transition-colors duration-150 hover:text-white"
                        >
                          Change type
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsAddOfferingOpen(
                              false
                            );
                            void discardNewOfferingDraft();
                          }}
                          className="text-xs font-semibold text-white/35 transition-colors duration-150 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-7 lg:p-8">
                    <div className="flex items-start justify-between gap-8">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--crave-silver-500)]">
                          The basics
                        </p>

                        <h3 className="mt-2 font-serif text-[29px] font-semibold tracking-[-0.035em]">
                          Start with what customers see.
                        </h3>
                      </div>

                      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--crave-silver-400)]">
                        01
                      </span>
                    </div>

                    <div className="mt-7 grid gap-7 xl:grid-cols-[220px_1fr]">
                      <div>
                        <label className="group relative block aspect-[4/3] cursor-pointer overflow-hidden rounded-[14px] border border-[var(--crave-silver-200)] bg-[var(--crave-black)]">
                          {draftPhotoUrl ? (
                            <>
                              <img
                                src={draftPhotoUrl}
                                alt=""
                                className="h-full w-full object-cover"
                              />

                              <div className="absolute inset-0 bg-black/10 transition-colors duration-200 group-hover:bg-black/20" />

                              <span className="absolute bottom-3 left-3 rounded-[7px] bg-black/65 px-2.5 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                                Change photo
                              </span>
                            </>
                          ) : (
                            <div className="flex h-full flex-col justify-between p-5 text-white">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">
                                  Food identity
                                </span>

                                <ImagePlus
                                  className="h-4 w-4 text-white/55"
                                  strokeWidth={1.6}
                                />
                              </div>

                              <div>
                                <p className="font-serif text-[22px] font-semibold leading-[1.02] tracking-[-0.035em]">
                                  Add a photograph
                                </p>

                                <p className="mt-2 text-[11px] leading-5 text-white/45">
                                  Optional for now.
                                  It stays local until
                                  this offering has an ID.
                                </p>
                              </div>
                            </div>
                          )}

                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(event) => {
                              const file =
                                event.currentTarget
                                  .files?.[0];

                              if (!file) {
                                return;
                              }

                              setDraftPhotoFile(
                                file
                              );

                              setDraftPhotoUrl(
                                URL.createObjectURL(
                                  file
                                )
                              );

                              event.currentTarget.value =
                                "";
                            }}
                          />
                        </label>

                        {draftPhotoFile && (
                          <p className="mt-2 truncate text-[10px] text-[var(--crave-silver-500)]">
                            {draftPhotoFile.name}
                          </p>
                        )}
                      </div>

                      <div className="grid gap-5">
                        <label className="grid gap-2">
                          <span className="text-[11px] font-semibold text-[var(--crave-silver-600)]">
                            Name
                          </span>

                          <input
                            type="text"
                            value={
                              draftOfferingName
                            }
                            onChange={(event) =>
                              setDraftOfferingName(
                                event.currentTarget
                                  .value
                              )
                            }
                            placeholder={
                              newOfferingKind ===
                              "SINGLE"
                                ? "Chicken Shawarma"
                                : "Weekend Special"
                            }
                            className="h-12 rounded-[9px] border border-[var(--crave-silver-200)] bg-white px-4 text-[15px] font-medium outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[var(--crave-silver-400)] focus:border-[var(--crave-black)] focus:shadow-[0_0_0_1px_var(--crave-black)]"
                          />
                        </label>

                        <label className="grid gap-2">
                          <span className="text-[11px] font-semibold text-[var(--crave-silver-600)]">
                            Category
                          </span>

                          <select
                            value={draftCategoryId}
                            onChange={(event) =>
                              setDraftCategoryId(
                                event.currentTarget
                                  .value
                              )
                            }
                            className="h-12 rounded-[9px] border border-[var(--crave-silver-200)] bg-white px-4 text-[14px] font-medium outline-none transition-[border-color,box-shadow] duration-150 focus:border-[var(--crave-black)] focus:shadow-[0_0_0_1px_var(--crave-black)]"
                          >
                            <option value="">
                              Choose category
                            </option>

                            {snapshot.categories.map(
                              (category) => (
                                <option
                                  key={
                                    category.categoryId
                                  }
                                  value={
                                    category.categoryId
                                  }
                                >
                                  {category.name}
                                </option>
                              )
                            )}
                          </select>
                        </label>

                        <label className="grid gap-2">
                          <span className="text-[11px] font-semibold text-[var(--crave-silver-600)]">
                            Selling price
                          </span>

                          <div className="flex h-[58px] items-center rounded-[10px] border border-[var(--crave-silver-200)] bg-white transition-[border-color,box-shadow] duration-150 focus-within:border-[var(--crave-black)] focus-within:shadow-[0_0_0_1px_var(--crave-black)]">
                            <span className="border-r border-[var(--crave-silver-200)] px-4 font-serif text-[21px] font-semibold">
                              ₦
                            </span>

                            <input
                              type="text"
                              inputMode="numeric"
                              value={
                                draftPriceDigits
                                  ? Number(
                                      draftPriceDigits
                                    ).toLocaleString(
                                      "en-NG"
                                    )
                                  : ""
                              }
                              onChange={(event) => {
                                const digits =
                                  event.currentTarget.value.replace(
                                    /\D/g,
                                    ""
                                  );

                                setDraftPriceDigits(
                                  digits
                                );
                              }}
                              placeholder="4,500"
                              className="h-full min-w-0 flex-1 bg-transparent px-4 font-serif text-[25px] font-semibold tracking-[-0.025em] outline-none placeholder:text-[var(--crave-silver-300)]"
                            />
                          </div>

                          <span className="text-[10px] leading-4 text-[var(--crave-silver-500)]">
                            The price customers will
                            see.
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-[var(--crave-silver-200)] pt-5">
                      <div>
                        <p className="text-xs font-semibold text-[var(--crave-black)]">
                          {draftOfferingName.trim() &&
                          draftCategoryId &&
                          draftPriceDigits
                            ? "The offering has an identity."
                            : "Complete the essentials above."}
                        </p>

                        <p className="mt-1 text-[10px] text-[var(--crave-silver-500)]">
                          Description and preparation
                          come next.
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={
                          !draftOfferingName.trim() ||
                          !draftCategoryId ||
                          !draftPriceDigits
                        }
                        onClick={() =>
                          setNewOfferingStage(
                            "DETAILS"
                          )
                        }
                        className="inline-flex h-10 shrink-0 items-center rounded-[8px] bg-[var(--crave-black)] px-4 text-xs font-semibold text-white transition-[opacity,transform] duration-150 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-25"
                      >
                        Continue
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            )}


          {isAddOfferingOpen &&
            newOfferingStage === "DETAILS" &&
            newOfferingKind && (
              <section className="mt-7 overflow-hidden rounded-[16px] border border-[var(--crave-silver-200)] bg-white">
                <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                  <div className="border-b border-[var(--crave-silver-200)] bg-[var(--crave-black)] p-8 text-white lg:border-b-0 lg:border-r">
                    <div className="flex h-full min-h-[430px] flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                            New offering
                          </p>

                          <span className="rounded-full border border-white/15 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white/55">
                            {newOfferingKind ===
                            "SINGLE"
                              ? "Single"
                              : "Combo / meal"}
                          </span>
                        </div>

                        <h2 className="mt-6 max-w-[390px] font-serif text-[40px] font-semibold leading-[0.97] tracking-[-0.045em]">
                          Give it enough context.
                        </h2>

                        <p className="mt-5 max-w-[360px] text-sm leading-6 text-white/55">
                          The identity is already clear.
                          Add only the extra detail that
                          helps customers and operations
                          understand this offering.
                        </p>

                        <div className="mt-9 border-t border-white/10 pt-5">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-white/35">
                            Already set
                          </p>

                          <p className="mt-3 font-serif text-[23px] font-semibold tracking-[-0.03em]">
                            {draftOfferingName}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-[7px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-white/60">
                              {
                                snapshot.categories.find(
                                  (category) =>
                                    category.categoryId ===
                                    draftCategoryId
                                )?.name
                              }
                            </span>

                            <span className="rounded-[7px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-white/60">
                              ₦
                              {Number(
                                draftPriceDigits
                              ).toLocaleString(
                                "en-NG"
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-10 flex items-center gap-5">
                        <button
                          type="button"
                          onClick={() =>
                            setNewOfferingStage(
                              "BASICS"
                            )
                          }
                          className="text-xs font-semibold text-white/55 transition-colors duration-150 hover:text-white"
                        >
                          Back to basics
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsAddOfferingOpen(
                              false
                            );
                            void discardNewOfferingDraft();
                          }}
                          className="text-xs font-semibold text-white/35 transition-colors duration-150 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-7 lg:p-8">
                    <div className="flex items-start justify-between gap-8">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--crave-silver-500)]">
                          A little more detail
                        </p>

                        <h3 className="mt-2 font-serif text-[29px] font-semibold tracking-[-0.035em]">
                          Help people understand it.
                        </h3>
                      </div>

                      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--crave-silver-400)]">
                        02
                      </span>
                    </div>

                    <div className="mt-8 grid gap-7">
                      <label className="grid gap-2">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[11px] font-semibold text-[var(--crave-silver-600)]">
                            Description
                          </span>

                          <span className="text-[9px] font-medium uppercase tracking-[0.08em] text-[var(--crave-silver-400)]">
                            Optional
                          </span>
                        </div>

                        <textarea
                          value={
                            draftDescription
                          }
                          onChange={(event) =>
                            setDraftDescription(
                              event.currentTarget.value
                            )
                          }
                          placeholder={
                            newOfferingKind ===
                            "SINGLE"
                              ? "Grilled chicken, vegetables and house sauce."
                              : "A complete meal built for the weekend rush."
                          }
                          rows={4}
                          className="resize-none rounded-[10px] border border-[var(--crave-silver-200)] bg-white px-4 py-3 text-[14px] leading-6 outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[var(--crave-silver-400)] focus:border-[var(--crave-black)] focus:shadow-[0_0_0_1px_var(--crave-black)]"
                        />

                        <span className="text-[10px] leading-4 text-[var(--crave-silver-500)]">
                          Keep it useful. The food
                          should still do most of the
                          talking.
                        </span>
                      </label>

                      <div className="border-t border-[var(--crave-silver-200)] pt-6">
                        <label className="grid max-w-[300px] gap-2">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[11px] font-semibold text-[var(--crave-silver-600)]">
                              Preparation estimate
                            </span>

                            <span className="text-[9px] font-medium uppercase tracking-[0.08em] text-[var(--crave-silver-400)]">
                              Optional
                            </span>
                          </div>

                          <div className="flex h-12 items-center rounded-[9px] border border-[var(--crave-silver-200)] bg-white transition-[border-color,box-shadow] duration-150 focus-within:border-[var(--crave-black)] focus-within:shadow-[0_0_0_1px_var(--crave-black)]">
                            <input
                              type="text"
                              inputMode="numeric"
                              value={
                                draftPreparationMinutes
                              }
                              onChange={(event) =>
                                setDraftPreparationMinutes(
                                  event.currentTarget.value.replace(
                                    /\D/g,
                                    ""
                                  )
                                )
                              }
                              placeholder="12"
                              className="h-full min-w-0 flex-1 bg-transparent px-4 text-[15px] font-semibold outline-none placeholder:text-[var(--crave-silver-300)]"
                            />

                            <span className="border-l border-[var(--crave-silver-200)] px-4 text-[11px] font-semibold text-[var(--crave-silver-500)]">
                              minutes
                            </span>
                          </div>
                        </label>

                        <p className="mt-3 max-w-[520px] text-[10px] leading-4 text-[var(--crave-silver-500)]">
                          This uses the existing
                          preparation estimate in the
                          Catalog contract. No kitchen
                          scheduling behavior is being
                          invented here.
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-[var(--crave-silver-200)] pt-5">
                      <div>
                        <p className="text-xs font-semibold text-[var(--crave-black)]">
                          {newOfferingKind ===
                          "SINGLE"
                            ? "This offering is ready for the creation step."
                            : "Next, define how this meal is put together."}
                        </p>

                        <p className="mt-1 text-[10px] text-[var(--crave-silver-500)]">
                          Nothing has been submitted yet.
                        </p>
                      </div>

                      {newOfferingKind === "SINGLE" ? (
                        <span className="rounded-[8px] bg-[var(--crave-black)] px-4 py-2.5 text-xs font-semibold text-white">
                          Ready to create
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setNewOfferingStage(
                              "MEAL_STRUCTURE"
                            )
                          }
                          className="rounded-[8px] bg-[var(--crave-black)] px-4 py-2.5 text-xs font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:translate-y-px"
                        >
                          Meal structure next
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}


          {isAddOfferingOpen &&
            newOfferingStage === "MEAL_STRUCTURE" &&
            newOfferingKind === "BUNDLE" && (
              <section className="mt-7 overflow-hidden rounded-[16px] border border-[var(--crave-silver-200)] bg-white">
                <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                  <div className="border-b border-[var(--crave-silver-200)] bg-[var(--crave-black)] p-8 text-white lg:border-b-0 lg:border-r">
                    <div className="flex h-full min-h-[430px] flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                            New offering
                          </p>

                          <span className="rounded-full border border-white/15 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white/55">
                            Combo / meal
                          </span>
                        </div>

                        <h2 className="mt-6 max-w-[390px] font-serif text-[40px] font-semibold leading-[0.97] tracking-[-0.045em]">
                          How should this meal work?
                        </h2>

                        <p className="mt-5 max-w-[360px] text-sm leading-6 text-white/55">
                          Keep the customer decision simple.
                          Decide whether everyone gets the
                          same meal or makes choices inside it.
                        </p>

                        <div className="mt-9 border-t border-white/10 pt-5">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-white/35">
                            Already set
                          </p>

                          <p className="mt-3 font-serif text-[23px] font-semibold tracking-[-0.03em]">
                            {draftOfferingName}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-[7px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-white/60">
                              {
                                snapshot.categories.find(
                                  (category) =>
                                    category.categoryId ===
                                    draftCategoryId
                                )?.name
                              }
                            </span>

                            <span className="rounded-[7px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-white/60">
                              ₦
                              {Number(
                                draftPriceDigits
                              ).toLocaleString(
                                "en-NG"
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-10 flex items-center gap-5">
                        <button
                          type="button"
                          onClick={() =>
                            setNewOfferingStage(
                              "DETAILS"
                            )
                          }
                          className="text-xs font-semibold text-white/55 transition-colors duration-150 hover:text-white"
                        >
                          Back to details
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsAddOfferingOpen(
                              false
                            );
                            void discardNewOfferingDraft();
                          }}
                          className="text-xs font-semibold text-white/35 transition-colors duration-150 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-7 lg:p-8">
                    <div className="flex items-start justify-between gap-8">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--crave-silver-500)]">
                          Meal structure
                        </p>

                        <h3 className="mt-2 font-serif text-[29px] font-semibold tracking-[-0.035em]">
                          Choose how the meal is put together.
                        </h3>
                      </div>

                      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--crave-silver-400)]">
                        03
                      </span>
                    </div>

                    <div className="mt-8 grid gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setDraftMealStructure(
                            "FIXED"
                          )
                        }
                        className={[
                          "group flex min-h-[132px] items-center justify-between gap-8 rounded-[13px] border p-6 text-left transition-[border-color,background-color,transform] duration-150 active:translate-y-px",
                          draftMealStructure === "FIXED"
                            ? "border-[var(--crave-black)] bg-[var(--detail-surface)]"
                            : "border-[var(--crave-silver-200)] bg-white hover:border-[var(--crave-silver-400)]",
                        ].join(" ")}
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-serif text-[25px] font-semibold tracking-[-0.03em]">
                              Fixed meal
                            </span>

                            {draftMealStructure ===
                              "FIXED" && (
                              <span className="rounded-full bg-[var(--crave-black)] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white">
                                Selected
                              </span>
                            )}
                          </div>

                          <p className="mt-2 max-w-[480px] text-sm leading-6 text-[var(--crave-silver-600)]">
                            Everyone gets the same things.
                            One complete meal, one price,
                            one add to cart.
                          </p>
                        </div>

                        <span className="shrink-0 text-[24px] font-light text-[var(--crave-silver-400)]">
                          →
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDraftMealStructure(
                            "CUSTOMISABLE"
                          )
                        }
                        className={[
                          "group flex min-h-[132px] items-center justify-between gap-8 rounded-[13px] border p-6 text-left transition-[border-color,background-color,transform] duration-150 active:translate-y-px",
                          draftMealStructure === "CUSTOMISABLE"
                            ? "border-[var(--crave-black)] bg-[var(--detail-surface)]"
                            : "border-[var(--crave-silver-200)] bg-white hover:border-[var(--crave-silver-400)]",
                        ].join(" ")}
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-serif text-[25px] font-semibold tracking-[-0.03em]">
                              Customisable meal
                            </span>

                            {draftMealStructure ===
                              "CUSTOMISABLE" && (
                              <span className="rounded-full bg-[var(--crave-black)] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white">
                                Selected
                              </span>
                            )}
                          </div>

                          <p className="mt-2 max-w-[480px] text-sm leading-6 text-[var(--crave-silver-600)]">
                            Customers make choices inside
                            the meal while it still enters
                            the cart once.
                          </p>
                        </div>

                        <span className="shrink-0 text-[24px] font-light text-[var(--crave-silver-400)]">
                          →
                        </span>
                      </button>
                    </div>

                    <div className="mt-6 flex min-h-12 items-center justify-between border-t border-[var(--crave-silver-200)] pt-5">
                      <div>
                        <p className="text-xs font-semibold text-[var(--crave-black)]">
                          {draftMealStructure === "FIXED"
                            ? "Fixed meal selected."
                            : draftMealStructure === "CUSTOMISABLE"
                              ? "Customisable meal selected."
                              : "Choose one to continue."}
                        </p>

                        <p className="mt-1 text-[10px] text-[var(--crave-silver-500)]">
                          Nothing has been submitted yet.
                        </p>
                      </div>

                      {draftMealStructure === "FIXED" ? (
                        <button
                          type="button"
                          onClick={() =>
                            setNewOfferingStage(
                              "FIXED_CONTENTS"
                            )
                          }
                          className="rounded-[8px] bg-[var(--crave-black)] px-4 py-2.5 text-xs font-semibold text-white transition-[opacity,transform] duration-150 hover:opacity-90 active:translate-y-px"
                        >
                          Continue
                        </button>
                      ) : draftMealStructure === "CUSTOMISABLE" ? (
                        <span className="rounded-[8px] bg-[var(--crave-black)] px-4 py-2.5 text-xs font-semibold text-white">
                          Structure selected
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>
            )}


          {isAddOfferingOpen &&
            newOfferingStage === "FIXED_CONTENTS" &&
            newOfferingKind === "BUNDLE" &&
            draftMealStructure === "FIXED" && (
              <section className="mt-7 overflow-hidden rounded-[16px] border border-[var(--crave-silver-200)] bg-white">
                <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
                  <div className="border-b border-[var(--crave-silver-200)] bg-[var(--crave-black)] p-8 text-white lg:border-b-0 lg:border-r">
                    <div className="flex h-full min-h-[430px] flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                            New offering
                          </p>

                          <span className="rounded-full border border-white/15 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-white/55">
                            Fixed meal
                          </span>
                        </div>

                        <h2 className="mt-6 max-w-[390px] font-serif text-[40px] font-semibold leading-[0.97] tracking-[-0.045em]">
                          What comes with this meal?
                        </h2>

                        <p className="mt-5 max-w-[360px] text-sm leading-6 text-white/55">
                          Write the meal the same way your
                          kitchen thinks about it. Name each
                          thing included and set the quantity.
                        </p>

                        <div className="mt-9 border-t border-white/10 pt-5">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-white/35">
                            This meal
                          </p>

                          <p className="mt-3 font-serif text-[23px] font-semibold tracking-[-0.03em]">
                            {draftOfferingName}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-[7px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-white/60">
                              ₦
                              {Number(
                                draftPriceDigits
                              ).toLocaleString(
                                "en-NG"
                              )}
                            </span>

                            <span className="rounded-[7px] border border-white/10 bg-white/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-white/60">
                              {draftFixedComponents.filter(
                                (component) =>
                                  component.name.trim()
                              ).length}{" "}
                              {draftFixedComponents.filter(
                                (component) =>
                                  component.name.trim()
                              ).length === 1
                                ? "item"
                                : "items"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-10 flex items-center gap-5">
                        <button
                          type="button"
                          onClick={() =>
                            setNewOfferingStage(
                              "MEAL_STRUCTURE"
                            )
                          }
                          className="text-xs font-semibold text-white/55 transition-colors duration-150 hover:text-white"
                        >
                          Back to meal structure
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsAddOfferingOpen(false);
                            void discardNewOfferingDraft();
                          }}
                          className="text-xs font-semibold text-white/35 transition-colors duration-150 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="p-7 lg:p-8">
                    <div className="flex items-start justify-between gap-8">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[var(--crave-silver-500)]">
                          What's included?
                        </p>

                        <h3 className="mt-2 font-serif text-[29px] font-semibold tracking-[-0.035em]">
                          Build the kitchen list.
                        </h3>

                        <p className="mt-2 max-w-[520px] text-sm leading-6 text-[var(--crave-silver-600)]">
                          Keep it simple. These are the things
                          everyone gets when they order this meal.
                        </p>
                      </div>

                      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--crave-silver-400)]">
                        04
                      </span>
                    </div>

                    <div className="mt-8 grid gap-3">
                      {draftFixedComponents.length === 0 && (
                        <div className="rounded-[13px] border border-dashed border-[var(--crave-silver-300)] px-5 py-7">
                          <p className="text-sm font-semibold text-[var(--crave-black)]">
                            Nothing added yet.
                          </p>

                          <p className="mt-1 text-xs leading-5 text-[var(--crave-silver-500)]">
                            Start with the first thing that comes
                            with the meal.
                          </p>
                        </div>
                      )}

                      {draftFixedComponents.map(
                        (component, index) => (
                          <div
                            key={component.draftComponentId}
                            className="rounded-[13px] border border-[var(--crave-silver-200)] bg-white p-4"
                          >
                            <div className="flex items-center gap-3">
                              <span className="w-5 shrink-0 text-[10px] font-semibold text-[var(--crave-silver-400)]">
                                {String(index + 1).padStart(2, "0")}
                              </span>

                              <input
                                type="text"
                                value={component.name}
                                onChange={(event) => {
                                  const name =
                                    event.currentTarget.value;

                                  setDraftFixedComponents(
                                    (current) =>
                                      current.map((item) =>
                                        item.draftComponentId ===
                                        component.draftComponentId
                                          ? { ...item, name }
                                          : item
                                      )
                                  );
                                }}
                                placeholder="e.g. Jollof Rice"
                                className="h-11 min-w-0 flex-1 rounded-[9px] border border-[var(--crave-silver-200)] bg-white px-3.5 text-sm font-medium outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-[var(--crave-silver-400)] focus:border-[var(--crave-black)] focus:shadow-[0_0_0_1px_var(--crave-black)]"
                              />

                              <div className="flex h-11 shrink-0 items-center rounded-[9px] border border-[var(--crave-silver-200)]">
                                <button
                                  type="button"
                                  disabled={component.quantity <= 1}
                                  onClick={() =>
                                    setDraftFixedComponents(
                                      (current) =>
                                        current.map((item) =>
                                          item.draftComponentId ===
                                          component.draftComponentId
                                            ? {
                                                ...item,
                                                quantity: Math.max(
                                                  1,
                                                  item.quantity - 1
                                                ),
                                              }
                                            : item
                                        )
                                    )
                                  }
                                  className="h-full w-9 text-sm font-semibold text-[var(--crave-silver-600)] disabled:opacity-25"
                                >
                                  −
                                </button>

                                <span className="flex h-full min-w-9 items-center justify-center border-x border-[var(--crave-silver-200)] px-2 text-xs font-semibold text-[var(--crave-black)]">
                                  {component.quantity}
                                </span>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraftFixedComponents(
                                      (current) =>
                                        current.map((item) =>
                                          item.draftComponentId ===
                                          component.draftComponentId
                                            ? {
                                                ...item,
                                                quantity:
                                                  item.quantity + 1,
                                              }
                                            : item
                                        )
                                    )
                                  }
                                  className="h-full w-9 text-sm font-semibold text-[var(--crave-silver-600)]"
                                >
                                  +
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  setDraftFixedComponents(
                                    (current) =>
                                      current.filter(
                                        (item) =>
                                          item.draftComponentId !==
                                          component.draftComponentId
                                      )
                                  )
                                }
                                className="shrink-0 px-1 text-[10px] font-semibold text-[var(--crave-silver-400)] transition-colors duration-150 hover:text-[var(--crave-black)]"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setDraftFixedComponents(
                          (current) => [
                            ...current,
                            {
                              draftComponentId:
                                crypto.randomUUID(),
                              name: "",
                              quantity: 1,
                            },
                          ]
                        )
                      }
                      className="mt-4 inline-flex h-10 items-center gap-2 rounded-[8px] border border-[var(--crave-silver-200)] px-3.5 text-xs font-semibold text-[var(--crave-black)] transition-[border-color,transform] duration-150 hover:border-[var(--crave-silver-400)] active:translate-y-px"
                    >
                      <span className="text-[16px] font-light">
                        +
                      </span>
                      Add another item
                    </button>

                    <div className="mt-8 flex items-center justify-between border-t border-[var(--crave-silver-200)] pt-5">
                      <div>
                        <p className="text-xs font-semibold text-[var(--crave-black)]">
                          {draftFixedComponents.some(
                            (component) =>
                              component.name.trim()
                          )
                            ? "Meal contents ready."
                            : "Add at least one item."}
                        </p>

                        <p className="mt-1 text-[10px] text-[var(--crave-silver-500)]">
                          Nothing has been submitted yet.
                        </p>
                      </div>

                      {draftFixedComponents.some(
                        (component) =>
                          component.name.trim()
                      ) && (
                        <span className="rounded-[8px] bg-[var(--crave-black)] px-4 py-2.5 text-xs font-semibold text-white">
                          Contents ready
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}

          <section className="mt-7 grid min-h-[92px] grid-cols-4 rounded-[11px] border border-[var(--crave-silver-200)]">
            <div className="flex items-center gap-4 border-r border-[var(--crave-silver-200)] px-6">
              <span className="font-serif text-[27px] font-semibold">
                {snapshot.offerings.length}
              </span>

              <span className="text-sm text-[var(--crave-silver-600)]">
                offerings
              </span>
            </div>

            <div className="flex items-center gap-4 border-r border-[var(--crave-silver-200)] px-6">
              <span className="font-serif text-[27px] font-semibold">
                {bundleCount}
              </span>

              <span className="text-sm text-[var(--crave-silver-600)]">
                combos / meals
              </span>
            </div>

            <div className="flex items-center gap-4 border-r border-[var(--crave-silver-200)] px-6">
              <span className="font-serif text-[27px] font-semibold">
                {photographedCount}
                <span className="text-[16px] text-[var(--crave-silver-400)]">
                  /{snapshot.offerings.length}
                </span>
              </span>

              <span className="text-sm text-[var(--crave-silver-600)]">
                photographed
              </span>
            </div>

            <div className="flex items-center gap-4 px-6">
              <span className="font-serif text-[27px] font-semibold">
                {unavailableCount}
              </span>

              <span className="text-sm text-[var(--crave-silver-600)]">
                unavailable
              </span>
            </div>
          </section>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-center gap-3 rounded-[10px] border border-[var(--detail-border-strong)] bg-[var(--detail-surface)] px-4 py-3 text-sm"
            >
              <AlertCircle
                className="h-4 w-4"
                strokeWidth={1.8}
              />
              {error}
            </div>
          )}

          <section className="mt-8 flex items-center justify-between gap-6 border-b border-[var(--crave-silver-200)]">
            <div className="flex min-w-0 items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() =>
                  setActiveCategory(
                    "all"
                  )
                }
                className={[
                  "relative h-12 shrink-0 px-4 text-sm font-semibold",
                  activeCategory === "all"
                    ? "text-[var(--crave-black)]"
                    : "text-[var(--crave-silver-500)]",
                ].join(" ")}
              >
                All

                {activeCategory ===
                  "all" && (
                  <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-[var(--crave-black)]" />
                )}
              </button>

              {snapshot.categories.map(
                (category) => (
                  <button
                    key={
                      category.categoryId
                    }
                    type="button"
                    onClick={() =>
                      setActiveCategory(
                        category.categoryId
                      )
                    }
                    className={[
                      "relative h-12 shrink-0 px-4 text-sm font-semibold",
                      activeCategory ===
                      category.categoryId
                        ? "text-[var(--crave-black)]"
                        : "text-[var(--crave-silver-500)]",
                    ].join(" ")}
                  >
                    {category.name}

                    <span className="ml-2 text-[10px] text-[var(--crave-silver-400)]">
                      {
                        category.offeringCount
                      }
                    </span>

                    {activeCategory ===
                      category.categoryId && (
                      <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-[var(--crave-black)]" />
                    )}
                  </button>
                )
              )}
            </div>

            <div className="hidden items-center gap-2 pb-3 text-[11px] font-medium text-[var(--crave-silver-500)] xl:flex">
              <Check
                className="h-3.5 w-3.5"
                strokeWidth={1.7}
              />
              One offering enters the cart once.
            </div>
          </section>

          <section className="mt-6 grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
            {visibleOfferings.map(
              (offering) => (
                <OfferingCard
                  key={
                    offering.offeringId
                  }
                  offering={offering}
                  uploading={
                    uploadingOfferingId ===
                    offering.offeringId
                  }
                  changingAvailability={
                    changingAvailabilityId ===
                    offering.offeringId
                  }
                  onUpload={
                    uploadPhoto
                  }
                  onSetPrimary={
                    setPrimaryPhoto
                  }
                  onRemoveMedia={
                    removePhoto
                  }
                  onAvailabilityChange={
                    toggleAvailability
                  }
                />
              )
            )}
          </section>
        </div>
      </main>
    </WorkspaceShell>
  );
}



