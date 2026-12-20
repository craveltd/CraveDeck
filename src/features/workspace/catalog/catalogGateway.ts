export type CatalogOfferingAvailability =
  | "AVAILABLE"
  | "UNAVAILABLE";

export type CatalogOfferingKind =
  | "SINGLE"
  | "BUNDLE";

export type CatalogOfferingMedia = {
  mediaId: string;

  /**
   * Display URL resolved by the Catalog read model.
   * Storage-provider details do not belong in UI components.
   */
  imageUrl: string;

  alt: string;

  /**
   * Vendor-selected focal point.
   *
   * Crave may crop the same photograph differently across
   * Catalog, Orders, Today and Kitchen while preserving
   * the important part of the composition.
   *
   * Values are normalized from 0 to 1.
   */
  focalPoint?: {
    x: number;
    y: number;
  };
};

export type CatalogOfferingComponent = {
  componentId: string;

  /**
   * Existing catalog identity when the component comes from
   * something the restaurant already sells independently.
   *
   * Not every future component is required to be independently
   * sellable, so this remains optional.
   */
  sourceOfferingId?: string;

  name: string;
  quantity: number;

  media?: CatalogOfferingMedia;
};

export type CatalogOfferingChoice = {
  choiceId: string;
  name: string;

  /**
   * Optional price adjustment in the offering currency.
   * Pricing authority remains server-side.
   */
  priceAdjustmentMinor?: number;

  media?: CatalogOfferingMedia;
};

export type CatalogOfferingChoiceGroup = {
  choiceGroupId: string;
  name: string;

  minimumSelections: number;
  maximumSelections: number;

  choices: CatalogOfferingChoice[];
};

export type CatalogOfferingSummary = {
  offeringId: string;

  /**
   * SINGLE:
   * A sellable offering without a fixed multi-component bundle.
   *
   * BUNDLE:
   * One sellable offering composed of multiple components.
   * It still enters the customer's cart as one offering.
   */
  kind: CatalogOfferingKind;

  name: string;
  description?: string;

  /**
   * All vendor-supplied photography belonging to this offering.
   *
   * A restaurant may provide multiple useful views of the same
   * sellable offering: plated presentation, another angle,
   * packaging, portion view, or the complete combo composition.
   */
  media?: CatalogOfferingMedia[];

  /**
   * Explicit visual identity used when a Crave surface needs
   * exactly one photograph for fast recognition.
   *
   * This points into media[].
   */
  primaryMediaId?: string;

  /**
   * Temporary compatibility bridge while the existing preview
   * gateway/store/UI migrate from one-photo storage.
   *
   * Do not build new product behavior against this field.
   */
  heroMedia?: CatalogOfferingMedia;

  priceMinor: number;
  currencyCode: string;

  categoryId: string;
  categoryName: string;

  availability: CatalogOfferingAvailability;

  /**
   * Populated when the offering represents a fixed composition.
   *
   * Example:
   * Weekend Special
   * - Jollof Rice x1
   * - Grilled Chicken x1
   * - Chapman x1
   */
  components: CatalogOfferingComponent[];

  /**
   * Populated when the customer may make selections inside
   * this one offering.
   *
   * Example:
   * Choose one rice / one protein / one drink.
   */
  choiceGroups: CatalogOfferingChoiceGroup[];

  preparationEstimateMinutes?: number;

  /**
   * Presentation-only routing context for Deck.
   * Detailed station authority remains a backend concern.
   */
  fulfilmentStation?: {
    stationId: string;
    stationName: string;
  };
};

export type CatalogCategorySummary = {
  categoryId: string;
  name: string;
  offeringCount: number;
};

export type CatalogSnapshot = {
  categories: CatalogCategorySummary[];
  offerings: CatalogOfferingSummary[];
};

export type CatalogHeroMediaUpload = {
  file: File;
  alt: string;

  focalPoint?: {
    x: number;
    y: number;
  };
};

/**
 * One vendor-supplied photograph belonging to an offering.
 *
 * This intentionally shares the current upload shape with the
 * historic hero-media operation while the compatibility bridge
 * remains in place.
 */
export type CatalogMediaUpload =
  CatalogHeroMediaUpload;

export type CreateCatalogOfferingInput = {
  kind: CatalogOfferingKind;

  name: string;
  description?: string;

  /**
   * The offering owns its selling price.
   *
   * A bundle is not required to equal the sum of the prices
   * of independently sold components.
   */
  priceMinor: number;
  currencyCode: string;

  categoryId: string;

  components: Array<{
    sourceOfferingId?: string;
    name: string;
    quantity: number;
  }>;

  choiceGroups: Array<{
    name: string;
    minimumSelections: number;
    maximumSelections: number;

    choices: Array<{
      name: string;
      priceAdjustmentMinor?: number;
    }>;
  }>;

  preparationEstimateMinutes?: number;
  fulfilmentStationId?: string;
};

export interface CatalogGateway {
  load(): Promise<CatalogSnapshot>;

  createOffering(
    input: CreateCatalogOfferingInput
  ): Promise<{
    offeringId: string;
  }>;

  setAvailability(
    offeringId: string,
    availability: CatalogOfferingAvailability
  ): Promise<void>;

  /**
   * Append another photograph to the offering.
   *
   * This does not replace existing photography.
   */
  uploadMedia(
    offeringId: string,
    upload: CatalogMediaUpload
  ): Promise<CatalogOfferingMedia>;

  /**
   * Choose which existing photograph represents the offering
   * when a Crave surface needs exactly one recognition image.
   */
  setPrimaryMedia(
    offeringId: string,
    mediaId: string
  ): Promise<void>;

  /**
   * Remove exactly one photograph from the offering.
   */
  removeMedia(
    offeringId: string,
    mediaId: string
  ): Promise<void>;

  /**
   * Temporary compatibility operation for the current Catalog UI.
   *
   * New product behavior should use uploadMedia +
   * setPrimaryMedia instead.
   */
  uploadHeroMedia(
    offeringId: string,
    upload: CatalogHeroMediaUpload
  ): Promise<CatalogOfferingMedia>;

  removeHeroMedia(
    offeringId: string,
    mediaId: string
  ): Promise<void>;
}


