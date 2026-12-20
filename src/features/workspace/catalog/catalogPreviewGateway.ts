import type {
  CatalogGateway,
  CatalogHeroMediaUpload,
  CatalogMediaUpload,
  CatalogOfferingAvailability,
  CatalogOfferingMedia,
  CatalogOfferingSummary,
  CatalogSnapshot,
  CreateCatalogOfferingInput,
} from "./catalogGateway";

import {
  deletePreviewCatalogHeroMedia,
  deletePreviewCatalogMedia,
  listPreviewCatalogHeroMedia,
  listPreviewCatalogOfferings,
  listPreviewCatalogMedia,
  listPreviewCatalogMediaForOffering,
  savePreviewCatalogOffering,
  savePreviewCatalogMedia,
} from "./catalogPreviewMediaStore";

const CATEGORY_NAMES: Record<string, string> = {
  meals: "Meals",
  combos: "Combos & Specials",
  drinks: "Drinks",
};

let mediaSequence = 0;

const previewObjectUrls =
  new Map<string, string>();

let mediaHydrationPromise:
  Promise<void> | null = null;

let offeringHydrationPromise:
  Promise<void> | null = null;

let offerings: CatalogOfferingSummary[] = [
  {
    offeringId: "preview-jollof-rice",
    kind: "SINGLE",
    name: "Jollof Rice",
    description:
      "Smoky party-style jollof rice.",
    priceMinor: 350000,
    currencyCode: "NGN",
    categoryId: "meals",
    categoryName: "Meals",
    availability: "AVAILABLE",
    components: [],
    choiceGroups: [],
    preparationEstimateMinutes: 12,
    fulfilmentStation: {
      stationId: "station-main-kitchen",
      stationName: "Main Kitchen",
    },
  },
  {
    offeringId: "preview-chicken-shawarma",
    kind: "SINGLE",
    name: "Chicken Shawarma",
    description:
      "Grilled chicken, vegetables and house sauce.",
    priceMinor: 450000,
    currencyCode: "NGN",
    categoryId: "meals",
    categoryName: "Meals",
    availability: "AVAILABLE",
    components: [],
    choiceGroups: [],
    preparationEstimateMinutes: 9,
    fulfilmentStation: {
      stationId: "station-shawarma",
      stationName: "Shawarma",
    },
  },
  {
    offeringId: "preview-weekend-special",
    kind: "BUNDLE",
    name: "Weekend Special",
    description:
      "A complete meal built for the weekend rush.",
    priceMinor: 850000,
    currencyCode: "NGN",
    categoryId: "combos",
    categoryName: "Combos & Specials",
    availability: "AVAILABLE",
    components: [
      {
        componentId: "weekend-jollof",
        sourceOfferingId: "preview-jollof-rice",
        name: "Jollof Rice",
        quantity: 1,
      },
      {
        componentId: "weekend-chicken",
        name: "Grilled Chicken",
        quantity: 1,
      },
      {
        componentId: "weekend-chapman",
        name: "Chapman",
        quantity: 1,
      },
    ],
    choiceGroups: [],
    preparationEstimateMinutes: 16,
  },
  {
    offeringId: "preview-rice-combo",
    kind: "BUNDLE",
    name: "Build Your Rice Combo",
    description:
      "Choose your rice, protein and drink as one complete meal.",
    priceMinor: 750000,
    currencyCode: "NGN",
    categoryId: "combos",
    categoryName: "Combos & Specials",
    availability: "AVAILABLE",
    components: [],
    choiceGroups: [
      {
        choiceGroupId: "rice-choice",
        name: "Choose your rice",
        minimumSelections: 1,
        maximumSelections: 1,
        choices: [
          {
            choiceId: "rice-jollof",
            name: "Jollof Rice",
          },
          {
            choiceId: "rice-fried",
            name: "Fried Rice",
          },
        ],
      },
      {
        choiceGroupId: "protein-choice",
        name: "Choose your protein",
        minimumSelections: 1,
        maximumSelections: 1,
        choices: [
          {
            choiceId: "protein-chicken",
            name: "Chicken",
          },
          {
            choiceId: "protein-turkey",
            name: "Turkey",
            priceAdjustmentMinor: 100000,
          },
          {
            choiceId: "protein-beef",
            name: "Beef",
          },
        ],
      },
      {
        choiceGroupId: "drink-choice",
        name: "Choose your drink",
        minimumSelections: 1,
        maximumSelections: 1,
        choices: [
          {
            choiceId: "drink-water",
            name: "Water",
          },
          {
            choiceId: "drink-malt",
            name: "Malt",
            priceAdjustmentMinor: 50000,
          },
          {
            choiceId: "drink-coke",
            name: "Coke",
          },
        ],
      },
    ],
    preparationEstimateMinutes: 15,
  },
  {
    offeringId: "preview-chapman",
    kind: "SINGLE",
    name: "Chapman",
    description:
      "Chilled house Chapman.",
    priceMinor: 180000,
    currencyCode: "NGN",
    categoryId: "drinks",
    categoryName: "Drinks",
    availability: "AVAILABLE",
    components: [],
    choiceGroups: [],
    fulfilmentStation: {
      stationId: "station-drinks",
      stationName: "Drinks",
    },
  },
];

function copyOffering(
  offering: CatalogOfferingSummary
): CatalogOfferingSummary {
  return {
    ...offering,
    media: offering.media
      ? offering.media.map(
          (media) => ({
            ...media,
            focalPoint:
              media.focalPoint
                ? {
                    ...media.focalPoint,
                  }
                : undefined,
          })
        )
      : undefined,
    heroMedia: offering.heroMedia
      ? {
          ...offering.heroMedia,
          focalPoint:
            offering.heroMedia.focalPoint
              ? {
                  ...offering.heroMedia
                    .focalPoint,
                }
              : undefined,
        }
      : undefined,
    components: offering.components.map(
      (component) => ({
        ...component,
        media: component.media
          ? {
              ...component.media,
              focalPoint:
                component.media.focalPoint
                  ? {
                      ...component.media
                        .focalPoint,
                    }
                  : undefined,
            }
          : undefined,
      })
    ),
    choiceGroups: offering.choiceGroups.map(
      (group) => ({
        ...group,
        choices: group.choices.map(
          (choice) => ({
            ...choice,
            media: choice.media
              ? {
                  ...choice.media,
                  focalPoint:
                    choice.media
                      .focalPoint
                      ? {
                          ...choice.media
                            .focalPoint,
                        }
                      : undefined,
                }
              : undefined,
          })
        ),
      })
    ),
  };
}

function toCatalogMedia(
  stored: {
    mediaId: string;
    blob: Blob;
    alt: string;
    focalPoint?: {
      x: number;
      y: number;
    };
  }
): CatalogOfferingMedia {
  const existingObjectUrl =
    previewObjectUrls.get(
      stored.mediaId
    );

  const imageUrl =
    existingObjectUrl ??
    URL.createObjectURL(
      stored.blob
    );

  previewObjectUrls.set(
    stored.mediaId,
    imageUrl
  );

  return {
    mediaId: stored.mediaId,
    imageUrl,
    alt: stored.alt,
    focalPoint:
      stored.focalPoint
        ? {
            ...stored.focalPoint,
          }
        : undefined,
  };
}

async function migrateLegacyHeroMedia() {
  const legacyMedia =
    await listPreviewCatalogHeroMedia();

  if (!legacyMedia.length) {
    return;
  }

  const existingMedia =
    await listPreviewCatalogMedia();

  const existingMediaIds =
    new Set(
      existingMedia.map(
        (media) => media.mediaId
      )
    );

  for (const legacy of legacyMedia) {
    const offeringExists =
      offerings.some(
        (offering) =>
          offering.offeringId ===
          legacy.offeringId
      );

    if (!offeringExists) {
      await deletePreviewCatalogHeroMedia(
        legacy.offeringId
      );

      continue;
    }

    /**
     * Idempotency:
     * the exact legacy mediaId may be migrated only once.
     *
     * The legacy record itself remains intact during this
     * compatibility stage so rollback cannot destroy the
     * photograph that already survived refresh.
     */
    if (
      existingMediaIds.has(
        legacy.mediaId
      )
    ) {
      const existing =
        existingMedia.find(
          (media) =>
            media.mediaId ===
            legacy.mediaId
        );

      if (
        existing &&
        existing.isPrimary !== true
      ) {
        await savePreviewCatalogMedia({
          ...existing,
          isPrimary: true,
        });
      }

      /**
       * The v2 record is now durable.
       * Remove the legacy source so a later delete cannot
       * accidentally resurrect this photograph.
       */
      await deletePreviewCatalogHeroMedia(
        legacy.offeringId
      );

      continue;
    }

    const mediaAlreadyForOffering =
      existingMedia.filter(
        (media) =>
          media.offeringId ===
          legacy.offeringId
      );

    await savePreviewCatalogMedia({
      mediaId: legacy.mediaId,
      offeringId:
        legacy.offeringId,
      blob: legacy.blob,
      alt: legacy.alt,
      focalPoint:
        legacy.focalPoint
          ? {
              ...legacy.focalPoint,
            }
          : undefined,
      position:
        mediaAlreadyForOffering.length,
      isPrimary: true,
      createdAt: Date.now(),
    });

    /**
     * Migration completed successfully.
     * The legacy copy is no longer authoritative.
     */
    await deletePreviewCatalogHeroMedia(
      legacy.offeringId
    );

    existingMediaIds.add(
      legacy.mediaId
    );

    existingMedia.push({
      mediaId: legacy.mediaId,
      offeringId:
        legacy.offeringId,
      blob: legacy.blob,
      alt: legacy.alt,
      focalPoint:
        legacy.focalPoint
          ? {
              ...legacy.focalPoint,
            }
          : undefined,
      position:
        mediaAlreadyForOffering.length,
      isPrimary: true,
      createdAt: Date.now(),
    });

    /**
     * Migration completed successfully.
     * The legacy copy is no longer authoritative.
     */
    await deletePreviewCatalogHeroMedia(
      legacy.offeringId
    );
  }
}

async function hydrateStoredHeroMedia() {
  if (mediaHydrationPromise) {
    return mediaHydrationPromise;
  }

  mediaHydrationPromise =
    (async () => {
      await hydrateStoredOfferings();
      /**
       * First move v1 one-photo records into the v2
       * multi-photo store. This operation is idempotent.
       */
      await migrateLegacyHeroMedia();

      const storedMedia =
        await listPreviewCatalogMedia();

      const byOffering =
        new Map<
          string,
          typeof storedMedia
        >();

      for (const stored of storedMedia) {
        const existing =
          byOffering.get(
            stored.offeringId
          );

        if (existing) {
          existing.push(stored);
        } else {
          byOffering.set(
            stored.offeringId,
            [stored]
          );
        }
      }

      offerings = offerings.map(
        (offering) => {
          const storedForOffering =
            (
              byOffering.get(
                offering.offeringId
              ) ?? []
            ).sort(
              (left, right) =>
                left.position -
                right.position
            );

          if (
            !storedForOffering.length
          ) {
            return {
              ...offering,
              media: undefined,
              primaryMediaId:
                undefined,
              heroMedia: undefined,
            };
          }

          const media =
            storedForOffering.map(
              toCatalogMedia
            );

          const persistedPrimary =
            storedForOffering.find(
              (candidate) =>
                candidate.isPrimary === true
            );

          const existingPrimary =
            offering.primaryMediaId
              ? media.find(
                  (candidate) =>
                    candidate.mediaId ===
                    offering.primaryMediaId
                )
              : undefined;

          const primary =
            (
              persistedPrimary
                ? media.find(
                    (candidate) =>
                      candidate.mediaId ===
                      persistedPrimary.mediaId
                  )
                : undefined
            ) ??
            existingPrimary ??
            media[0];

          return {
            ...offering,
            media,
            primaryMediaId:
              primary.mediaId,

            /**
             * Compatibility bridge only.
             * CatalogPage still renders heroMedia during
             * this stage.
             */
            heroMedia: primary,
          };
        }
      );
    })();

  return mediaHydrationPromise;
}

function buildSnapshot(): CatalogSnapshot {
  const categories = Object.entries(
    CATEGORY_NAMES
  ).map(([categoryId, name]) => ({
    categoryId,
    name,
    offeringCount: offerings.filter(
      (offering) =>
        offering.categoryId === categoryId
    ).length,
  }));

  return {
    categories,
    offerings: offerings.map(copyOffering),
  };
}

function updateOffering(
  offeringId: string,
  update: (
    offering: CatalogOfferingSummary
  ) => CatalogOfferingSummary
) {
  const exists = offerings.some(
    (offering) =>
      offering.offeringId === offeringId
  );

  if (!exists) {
    throw new Error(
      `Unknown preview offering: ${offeringId}`
    );
  }

  offerings = offerings.map((offering) =>
    offering.offeringId === offeringId
      ? update(offering)
      : offering
  );
}

function createComponentId(
  offeringId: string,
  index: number
) {
  return `${offeringId}-component-${index + 1}`;
}

function createChoiceGroupId(
  offeringId: string,
  index: number
) {
  return `${offeringId}-choice-group-${index + 1}`;
}

function createChoiceId(
  groupId: string,
  index: number
) {
  return `${groupId}-choice-${index + 1}`;
}

function buildCreatedOfferingSummary(
  offeringId: string,
  input: CreateCatalogOfferingInput
): CatalogOfferingSummary {
  const categoryName =
    CATEGORY_NAMES[input.categoryId] ??
    "Other";

  const components =
    input.components.map(
      (component, index) => ({
        componentId:
          createComponentId(
            offeringId,
            index
          ),
        sourceOfferingId:
          component.sourceOfferingId,
        name: component.name,
        quantity: component.quantity,
      })
    );

  const choiceGroups =
    input.choiceGroups.map(
      (group, groupIndex) => {
        const choiceGroupId =
          createChoiceGroupId(
            offeringId,
            groupIndex
          );

        return {
          choiceGroupId,
          name: group.name,
          minimumSelections:
            group.minimumSelections,
          maximumSelections:
            group.maximumSelections,
          choices: group.choices.map(
            (choice, choiceIndex) => ({
              choiceId: createChoiceId(
                choiceGroupId,
                choiceIndex
              ),
              name: choice.name,
              priceAdjustmentMinor:
                choice.priceAdjustmentMinor,
            })
          ),
        };
      }
    );

  return {
    offeringId,
    kind: input.kind,
    name: input.name,
    description: input.description,
    priceMinor: input.priceMinor,
    currencyCode: input.currencyCode,
    categoryId: input.categoryId,
    categoryName,
    availability: "AVAILABLE",
    components,
    choiceGroups,
    preparationEstimateMinutes:
      input.preparationEstimateMinutes,
    fulfilmentStation:
      input.fulfilmentStationId
        ? {
            stationId:
              input.fulfilmentStationId,
            stationName:
              "Assigned station",
          }
        : undefined,
  };
}

async function hydrateStoredOfferings() {
  if (offeringHydrationPromise) {
    return offeringHydrationPromise;
  }

  offeringHydrationPromise =
    (async () => {
      const storedOfferings =
        await listPreviewCatalogOfferings();

      const existingIds =
        new Set(
          offerings.map(
            (offering) =>
              offering.offeringId
          )
        );

      const recovered =
        storedOfferings
          .filter(
            (stored) =>
              !existingIds.has(
                stored.offeringId
              )
          )
          .map((stored) =>
            buildCreatedOfferingSummary(
              stored.offeringId,
              stored.input
            )
          );

      if (recovered.length > 0) {
        offerings = [
          ...offerings,
          ...recovered,
        ];
      }
    })();

  return offeringHydrationPromise;
}

async function uploadCatalogMedia(
  offeringId: string,
  upload: CatalogMediaUpload
): Promise<CatalogOfferingMedia> {
  await hydrateStoredHeroMedia();

  const offering =
    offerings.find(
      (candidate) =>
        candidate.offeringId ===
        offeringId
    );

  if (!offering) {
    throw new Error(
      `Unknown preview offering: ${offeringId}`
    );
  }

  const storedMedia =
    await listPreviewCatalogMediaForOffering(
      offeringId
    );

  const mediaId =
    `preview-media-${crypto.randomUUID()}`;

  const becomesPrimary =
    storedMedia.length === 0;

  await savePreviewCatalogMedia({
    offeringId,
    mediaId,
    blob: upload.file,
    alt: upload.alt,
    focalPoint:
      upload.focalPoint
        ? {
            ...upload.focalPoint,
          }
        : undefined,
    position: storedMedia.length,
    isPrimary: becomesPrimary,
    createdAt: Date.now(),
  });

  /**
   * The v2 store is now authoritative for this offering.
   */
  await deletePreviewCatalogHeroMedia(
    offeringId
  );

  const imageUrl =
    URL.createObjectURL(
      upload.file
    );

  previewObjectUrls.set(
    mediaId,
    imageUrl
  );

  const media: CatalogOfferingMedia = {
    mediaId,
    imageUrl,
    alt: upload.alt,
    focalPoint:
      upload.focalPoint
        ? {
            ...upload.focalPoint,
          }
        : undefined,
  };

  updateOffering(
    offeringId,
    (current) => {
      const nextMedia = [
        ...(current.media ?? []),
        media,
      ];

      const primaryMediaId =
        current.primaryMediaId ??
        mediaId;

      const primary =
        nextMedia.find(
          (candidate) =>
            candidate.mediaId ===
            primaryMediaId
        ) ??
        nextMedia[0];

      return {
        ...current,
        media: nextMedia,
        primaryMediaId:
          primary.mediaId,

        /**
         * Compatibility mirror for the current CatalogPage.
         */
        heroMedia: primary,
      };
    }
  );

  return {
    ...media,
    focalPoint:
      media.focalPoint
        ? {
            ...media.focalPoint,
          }
        : undefined,
  };
}

async function setPrimaryCatalogMedia(
  offeringId: string,
  mediaId: string
): Promise<void> {
  await hydrateStoredHeroMedia();

  const storedMedia =
    await listPreviewCatalogMediaForOffering(
      offeringId
    );

  if (
    !storedMedia.some(
      (candidate) =>
        candidate.mediaId ===
        mediaId
    )
  ) {
    throw new Error(
      `Unknown preview media: ${mediaId}`
    );
  }

  for (const record of storedMedia) {
    const shouldBePrimary =
      record.mediaId ===
      mediaId;

    if (
      record.isPrimary !==
      shouldBePrimary
    ) {
      await savePreviewCatalogMedia({
        ...record,
        isPrimary:
          shouldBePrimary,
      });
    }
  }

  await deletePreviewCatalogHeroMedia(
    offeringId
  );

  updateOffering(
    offeringId,
    (offering) => {
      const primary =
        offering.media?.find(
          (candidate) =>
            candidate.mediaId ===
            mediaId
        );

      if (!primary) {
        throw new Error(
          `Media ${mediaId} is not loaded for ${offeringId}.`
        );
      }

      return {
        ...offering,
        primaryMediaId: mediaId,
        heroMedia: primary,
      };
    }
  );
}

async function removeCatalogMedia(
  offeringId: string,
  mediaId: string
): Promise<void> {
  await hydrateStoredHeroMedia();

  const offering =
    offerings.find(
      (candidate) =>
        candidate.offeringId ===
        offeringId
    );

  if (!offering) {
    throw new Error(
      `Unknown preview offering: ${offeringId}`
    );
  }

  const storedMedia =
    await listPreviewCatalogMediaForOffering(
      offeringId
    );

  const removedRecord =
    storedMedia.find(
      (candidate) =>
        candidate.mediaId ===
        mediaId
    );

  if (!removedRecord) {
    throw new Error(
      `Unknown preview media: ${mediaId}`
    );
  }

  await deletePreviewCatalogMedia(
    mediaId
  );

  const remaining =
    storedMedia.filter(
      (candidate) =>
        candidate.mediaId !==
        mediaId
    );

  const removedWasPrimary =
    offering.primaryMediaId ===
      mediaId ||
    removedRecord.isPrimary ===
      true;

  let nextPrimaryMediaId =
    removedWasPrimary
      ? remaining[0]?.mediaId
      : offering.primaryMediaId;

  if (
    nextPrimaryMediaId &&
    !remaining.some(
      (candidate) =>
        candidate.mediaId ===
        nextPrimaryMediaId
    )
  ) {
    nextPrimaryMediaId =
      remaining[0]?.mediaId;
  }

  /**
   * Recompact positions and persist exactly one primary.
   */
  for (
    let index = 0;
    index < remaining.length;
    index += 1
  ) {
    const record =
      remaining[index];

    await savePreviewCatalogMedia({
      ...record,
      position: index,
      isPrimary:
        record.mediaId ===
        nextPrimaryMediaId,
    });
  }

  await deletePreviewCatalogHeroMedia(
    offeringId
  );

  const objectUrl =
    previewObjectUrls.get(
      mediaId
    );

  if (objectUrl) {
    URL.revokeObjectURL(
      objectUrl
    );

    previewObjectUrls.delete(
      mediaId
    );
  }

  updateOffering(
    offeringId,
    (current) => {
      const nextMedia =
        (current.media ?? []).filter(
          (candidate) =>
            candidate.mediaId !==
            mediaId
        );

      const primary =
        nextPrimaryMediaId
          ? nextMedia.find(
              (candidate) =>
                candidate.mediaId ===
                nextPrimaryMediaId
            )
          : undefined;

      return {
        ...current,
        media:
          nextMedia.length > 0
            ? nextMedia
            : undefined,
        primaryMediaId:
          primary?.mediaId,
        heroMedia: primary,
      };
    }
  );
}

export const catalogPreviewGateway: CatalogGateway = {
  async load() {
    await hydrateStoredHeroMedia();

    return buildSnapshot();
  },

  async createOffering(
    input: CreateCatalogOfferingInput
  ) {
    const offeringId =
      `preview-created-${crypto.randomUUID()}`;

    await savePreviewCatalogOffering({
      offeringId,
      input,
      createdAt: Date.now(),
    });

    offerings = [
      ...offerings,
      buildCreatedOfferingSummary(
        offeringId,
        input
      ),
    ];

    return {
      offeringId,
    };
  },

  async setAvailability(
    offeringId: string,
    availability:
      CatalogOfferingAvailability
  ) {
    updateOffering(
      offeringId,
      (offering) => ({
        ...offering,
        availability,
      })
    );
  },

  async uploadMedia(
    offeringId: string,
    upload: CatalogMediaUpload
  ) {
    return uploadCatalogMedia(
      offeringId,
      upload
    );
  },

  async setPrimaryMedia(
    offeringId: string,
    mediaId: string
  ) {
    await setPrimaryCatalogMedia(
      offeringId,
      mediaId
    );
  },

  async removeMedia(
    offeringId: string,
    mediaId: string
  ) {
    await removeCatalogMedia(
      offeringId,
      mediaId
    );
  },

  /**
   * Temporary compatibility behavior:
   *
   * "Change photo" on the current Catalog card still behaves
   * like replacement even though the underlying model now
   * supports a full collection.
   */
  async uploadHeroMedia(
    offeringId: string,
    upload: CatalogHeroMediaUpload
  ) {
    await hydrateStoredHeroMedia();

    const current =
      offerings.find(
        (candidate) =>
          candidate.offeringId ===
          offeringId
      );

    const previousPrimaryMediaId =
      current?.primaryMediaId ??
      current?.heroMedia?.mediaId;

    const uploaded =
      await uploadCatalogMedia(
        offeringId,
        upload
      );

    await setPrimaryCatalogMedia(
      offeringId,
      uploaded.mediaId
    );

    if (
      previousPrimaryMediaId &&
      previousPrimaryMediaId !==
        uploaded.mediaId
    ) {
      await removeCatalogMedia(
        offeringId,
        previousPrimaryMediaId
      );
    }

    return uploaded;
  },

  async removeHeroMedia(
    offeringId: string,
    mediaId: string
  ) {
    await removeCatalogMedia(
      offeringId,
      mediaId
    );
  },
};
