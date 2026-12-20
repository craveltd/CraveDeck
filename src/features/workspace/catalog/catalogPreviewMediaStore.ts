import type { CreateCatalogOfferingInput } from "./catalogGateway";

export type PreviewStoredCatalogHeroMedia = {
  offeringId: string;
  mediaId: string;
  blob: Blob;
  alt: string;

  focalPoint?: {
    x: number;
    y: number;
  };
};

export type PreviewStoredCatalogMedia = {
  mediaId: string;
  offeringId: string;

  blob: Blob;
  alt: string;

  focalPoint?: {
    x: number;
    y: number;
  };


  /**
   * Preview-only ordering metadata.
   * Production ordering remains backend authority.
   */
  position: number;

  /**
   * Preview-only persisted primary selection.
   *
   * Production ownership remains a backend concern.
   */
  isPrimary?: boolean;

  createdAt: number;
};

export type PreviewStoredCatalogOffering = {
  offeringId: string;
  input: CreateCatalogOfferingInput;
  createdAt: number;
};

export type PreviewStoredCatalogOfferingDraft = {
  draftId: "active-offering";

  kind: "SINGLE" | "BUNDLE" | null;
  stage: "TYPE" | "BASICS" | "DETAILS" | "MEAL_STRUCTURE" | "FIXED_CONTENTS";
  mealStructure?: "FIXED" | "CUSTOMISABLE" | null;

  fixedComponents?: Array<{
    draftComponentId: string;
    sourceOfferingId?: string;
    name: string;
    quantity: number;
  }>;

  name: string;
  categoryId: string;
  priceDigits: string;
  description: string;
  preparationMinutes: string;

  photo?: {
    blob: Blob;
    name: string;
    type: string;
    lastModified: number;
  };

  updatedAt: number;
};

const DATABASE_NAME =
  "crave-deck-preview";

/**
 * Version 1:
 * catalog-hero-media
 * - one record per offering
 *
 * Version 2:
 * catalog-offering-media
 * - many records per offering
 *
 * Version 3:
 * catalog-created-offerings
 * - one record per locally created preview offering
 *
 * Version 4:
 * catalog-active-offering-draft
 * - one recoverable in-progress Add Offering draft
 *
 * The v1 store is deliberately retained during migration so
 * existing locally uploaded photography is not destroyed.
 */
const DATABASE_VERSION = 4;

const LEGACY_HERO_MEDIA_STORE =
  "catalog-hero-media";

const OFFERING_MEDIA_STORE =
  "catalog-offering-media";

const OFFERING_ID_INDEX =
  "by-offering-id";

const CREATED_OFFERINGS_STORE =
  "catalog-created-offerings";

const ACTIVE_OFFERING_DRAFT_STORE =
  "catalog-active-offering-draft";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise(
    (resolve, reject) => {
      const request =
        indexedDB.open(
          DATABASE_NAME,
          DATABASE_VERSION
        );

      request.onupgradeneeded = () => {
        const database =
          request.result;

        /**
         * Preserve/create the legacy store.
         *
         * Existing browsers already have this from v1.
         * Fresh preview databases still get it because the
         * compatibility API remains live until migration ends.
         */
        if (
          !database.objectStoreNames.contains(
            LEGACY_HERO_MEDIA_STORE
          )
        ) {
          database.createObjectStore(
            LEGACY_HERO_MEDIA_STORE,
            {
              keyPath: "offeringId",
            }
          );
        }

        /**
         * New multi-photo authority.
         *
         * mediaId is globally unique inside the preview.
         * offeringId is indexed so one offering can own
         * several photographs.
         */
        if (
          !database.objectStoreNames.contains(
            OFFERING_MEDIA_STORE
          )
        ) {
          const store =
            database.createObjectStore(
              OFFERING_MEDIA_STORE,
              {
                keyPath: "mediaId",
              }
            );

          store.createIndex(
            OFFERING_ID_INDEX,
            "offeringId",
            {
              unique: false,
            }
          );
        }

        /**
         * Version 3: locally created offerings.
         *
         * This is preview-only persistence. It prevents
         * a successfully created offering from vanishing
         * when the browser reloads.
         */
        if (
          !database.objectStoreNames.contains(
            CREATED_OFFERINGS_STORE
          )
        ) {
          database.createObjectStore(
            CREATED_OFFERINGS_STORE,
            {
              keyPath: "offeringId",
            }
          );
        }

        /**
         * Version 4: recoverable Add Offering draft.
         *
         * A vendor should not lose unfinished menu work
         * because the page reloads or the tab is interrupted.
         */
        if (
          !database.objectStoreNames.contains(
            ACTIVE_OFFERING_DRAFT_STORE
          )
        ) {
          database.createObjectStore(
            ACTIVE_OFFERING_DRAFT_STORE,
            {
              keyPath: "draftId",
            }
          );
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(
          request.error ??
            new Error(
              "Preview media database could not be opened."
            )
        );
      };
    }
  );
}

function transactionPromise(
  transaction: IDBTransaction,
  errorMessage: string
): Promise<void> {
  return new Promise<void>(
    (resolve, reject) => {
      transaction.oncomplete =
        () => resolve();

      transaction.onerror = () => {
        reject(
          transaction.error ??
            new Error(errorMessage)
        );
      };

      transaction.onabort = () => {
        reject(
          transaction.error ??
            new Error(errorMessage)
        );
      };
    }
  );
}

/**
 * ─────────────────────────────────────────────
 * Legacy one-photo compatibility API
 * ─────────────────────────────────────────────
 *
 * Do not build new UI behavior against these functions.
 * They remain temporarily so the current Catalog preview
 * survives while we migrate existing browser data.
 */

export async function listPreviewCatalogHeroMedia(): Promise<
  PreviewStoredCatalogHeroMedia[]
> {
  const database =
    await openDatabase();

  try {
    return await new Promise(
      (resolve, reject) => {
        const transaction =
          database.transaction(
            LEGACY_HERO_MEDIA_STORE,
            "readonly"
          );

        const store =
          transaction.objectStore(
            LEGACY_HERO_MEDIA_STORE
          );

        const request =
          store.getAll();

        request.onsuccess = () => {
          resolve(
            request.result as
              PreviewStoredCatalogHeroMedia[]
          );
        };

        request.onerror = () => {
          reject(
            request.error ??
              new Error(
                "Stored preview hero media could not be read."
              )
          );
        };
      }
    );
  } finally {
    database.close();
  }
}

export async function savePreviewCatalogHeroMedia(
  media: PreviewStoredCatalogHeroMedia
): Promise<void> {
  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        LEGACY_HERO_MEDIA_STORE,
        "readwrite"
      );

    transaction
      .objectStore(
        LEGACY_HERO_MEDIA_STORE
      )
      .put(media);

    await transactionPromise(
      transaction,
      "Preview hero media could not be saved."
    );
  } finally {
    database.close();
  }
}

export async function deletePreviewCatalogHeroMedia(
  offeringId: string
): Promise<void> {
  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        LEGACY_HERO_MEDIA_STORE,
        "readwrite"
      );

    transaction
      .objectStore(
        LEGACY_HERO_MEDIA_STORE
      )
      .delete(offeringId);

    await transactionPromise(
      transaction,
      "Preview hero media could not be removed."
    );
  } finally {
    database.close();
  }
}

/**
 * ─────────────────────────────────────────────
 * Multi-photo offering media API
 * ─────────────────────────────────────────────
 */

export async function listPreviewCatalogMedia(): Promise<
  PreviewStoredCatalogMedia[]
> {
  const database =
    await openDatabase();

  try {
    return await new Promise(
      (resolve, reject) => {
        const transaction =
          database.transaction(
            OFFERING_MEDIA_STORE,
            "readonly"
          );

        const request =
          transaction
            .objectStore(
              OFFERING_MEDIA_STORE
            )
            .getAll();

        request.onsuccess = () => {
          resolve(
            (
              request.result as
                PreviewStoredCatalogMedia[]
            ).sort(
              (left, right) =>
                left.position -
                right.position
            )
          );
        };

        request.onerror = () => {
          reject(
            request.error ??
              new Error(
                "Preview offering media could not be read."
              )
          );
        };
      }
    );
  } finally {
    database.close();
  }
}

export async function listPreviewCatalogMediaForOffering(
  offeringId: string
): Promise<PreviewStoredCatalogMedia[]> {
  const database =
    await openDatabase();

  try {
    return await new Promise(
      (resolve, reject) => {
        const transaction =
          database.transaction(
            OFFERING_MEDIA_STORE,
            "readonly"
          );

        const store =
          transaction.objectStore(
            OFFERING_MEDIA_STORE
          );

        const index =
          store.index(
            OFFERING_ID_INDEX
          );

        const request =
          index.getAll(offeringId);

        request.onsuccess = () => {
          resolve(
            (
              request.result as
                PreviewStoredCatalogMedia[]
            ).sort(
              (left, right) =>
                left.position -
                right.position
            )
          );
        };

        request.onerror = () => {
          reject(
            request.error ??
              new Error(
                "Offering photography could not be read."
              )
          );
        };
      }
    );
  } finally {
    database.close();
  }
}

export async function savePreviewCatalogMedia(
  media: PreviewStoredCatalogMedia
): Promise<void> {
  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        OFFERING_MEDIA_STORE,
        "readwrite"
      );

    transaction
      .objectStore(
        OFFERING_MEDIA_STORE
      )
      .put(media);

    await transactionPromise(
      transaction,
      "Offering photography could not be saved."
    );
  } finally {
    database.close();
  }
}

export async function deletePreviewCatalogMedia(
  mediaId: string
): Promise<void> {
  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        OFFERING_MEDIA_STORE,
        "readwrite"
      );

    transaction
      .objectStore(
        OFFERING_MEDIA_STORE
      )
      .delete(mediaId);

    await transactionPromise(
      transaction,
      "Offering photograph could not be removed."
    );
  } finally {
    database.close();
  }
}

export async function deleteAllPreviewCatalogMediaForOffering(
  offeringId: string
): Promise<void> {
  const media =
    await listPreviewCatalogMediaForOffering(
      offeringId
    );

  if (!media.length) {
    return;
  }

  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        OFFERING_MEDIA_STORE,
        "readwrite"
      );

    const store =
      transaction.objectStore(
        OFFERING_MEDIA_STORE
      );

    for (const record of media) {
      store.delete(record.mediaId);
    }

    await transactionPromise(
      transaction,
      "Offering photography could not be cleared."
    );
  } finally {
    database.close();
  }
}


/**
 * ─────────────────────────────────────────────
 * Preview-created offering persistence
 * ─────────────────────────────────────────────
 */

export async function listPreviewCatalogOfferings(): Promise<
  PreviewStoredCatalogOffering[]
> {
  const database =
    await openDatabase();

  try {
    return await new Promise(
      (resolve, reject) => {
        const transaction =
          database.transaction(
            CREATED_OFFERINGS_STORE,
            "readonly"
          );

        const request =
          transaction
            .objectStore(
              CREATED_OFFERINGS_STORE
            )
            .getAll();

        request.onsuccess = () => {
          resolve(
            (
              request.result as
                PreviewStoredCatalogOffering[]
            ).sort(
              (left, right) => {
                const createdDifference =
                  left.createdAt -
                  right.createdAt;

                if (createdDifference !== 0) {
                  return createdDifference;
                }

                return left.offeringId.localeCompare(
                  right.offeringId
                );
              }
            )
          );
        };

        request.onerror = () => {
          reject(
            request.error ??
              new Error(
                "Stored preview offerings could not be read."
              )
          );
        };
      }
    );
  } finally {
    database.close();
  }
}

export async function savePreviewCatalogOffering(
  offering: PreviewStoredCatalogOffering
): Promise<void> {
  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        CREATED_OFFERINGS_STORE,
        "readwrite"
      );

    transaction
      .objectStore(
        CREATED_OFFERINGS_STORE
      )
      .put(offering);

    await transactionPromise(
      transaction,
      "Preview offering could not be saved."
    );
  } finally {
    database.close();
  }
}

/**
 * ─────────────────────────────────────────────
 * Recoverable Add Offering draft
 * ─────────────────────────────────────────────
 */

export async function loadPreviewCatalogOfferingDraft(): Promise<
  PreviewStoredCatalogOfferingDraft | null
> {
  const database =
    await openDatabase();

  try {
    return await new Promise(
      (resolve, reject) => {
        const transaction =
          database.transaction(
            ACTIVE_OFFERING_DRAFT_STORE,
            "readonly"
          );

        const request =
          transaction
            .objectStore(
              ACTIVE_OFFERING_DRAFT_STORE
            )
            .get("active-offering");

        request.onsuccess = () => {
          resolve(
            (
              request.result as
                | PreviewStoredCatalogOfferingDraft
                | undefined
            ) ?? null
          );
        };

        request.onerror = () => {
          reject(
            request.error ??
              new Error(
                "The active preview offering draft could not be read."
              )
          );
        };
      }
    );
  } finally {
    database.close();
  }
}

export async function savePreviewCatalogOfferingDraft(
  draft: PreviewStoredCatalogOfferingDraft
): Promise<void> {
  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        ACTIVE_OFFERING_DRAFT_STORE,
        "readwrite"
      );

    transaction
      .objectStore(
        ACTIVE_OFFERING_DRAFT_STORE
      )
      .put(draft);

    await transactionPromise(
      transaction,
      "The active preview offering draft could not be saved."
    );
  } finally {
    database.close();
  }
}

export async function deletePreviewCatalogOfferingDraft(): Promise<void> {
  const database =
    await openDatabase();

  try {
    const transaction =
      database.transaction(
        ACTIVE_OFFERING_DRAFT_STORE,
        "readwrite"
      );

    transaction
      .objectStore(
        ACTIVE_OFFERING_DRAFT_STORE
      )
      .delete("active-offering");

    await transactionPromise(
      transaction,
      "The active preview offering draft could not be discarded."
    );
  } finally {
    database.close();
  }
}
