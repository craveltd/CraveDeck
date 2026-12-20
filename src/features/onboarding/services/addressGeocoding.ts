export type AddressGeocodingMatchQuality =
  | "exact"
  | "broadened";

export type AddressGeocodingCandidate = {
  id: string;
  displayName: string;
  latitude: number;
  longitude: number;
  matchQuality: AddressGeocodingMatchQuality;
  matchedQuery: string;
};

export type AddressGeocodingFailureCode =
  | "QUERY_TOO_SHORT"
  | "NO_RESULTS"
  | "UNAVAILABLE"
  | "INVALID_RESPONSE";

export class AddressGeocodingError extends Error {
  readonly code: AddressGeocodingFailureCode;

  constructor(
    code: AddressGeocodingFailureCode,
    message: string
  ) {
    super(message);
    this.name = "AddressGeocodingError";
    this.code = code;
  }
}

type NominatimResult = {
  place_id?: number;
  osm_type?: string;
  osm_id?: number;
  display_name?: string;
  lat?: string;
  lon?: string;
  type?: string;
  addresstype?: string;
};

const DEFAULT_SEARCH_ENDPOINT =
  "https://" + "nominatim.openstreetmap.org/search";

const SEARCH_ENDPOINT =
  import.meta.env.VITE_CRAVE_GEOCODING_SEARCH_URL ??
  DEFAULT_SEARCH_ENDPOINT;

const MIN_REQUEST_INTERVAL_MS = 1100;
const REQUEST_TIMEOUT_MS = 8000;

let lastRequestAt = 0;

const memoryCache =
  new Map<string, AddressGeocodingCandidate[]>();

function normalizeQuery(query: string) {
  return query
    .trim()
    .replace(/,+$/g, "")
    .replace(/\s+/g, " ");
}

function cacheKey(query: string) {
  return normalizeQuery(query).toLowerCase();
}

function wait(milliseconds: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

function createSearchQueries(query: string) {
  const original = normalizeQuery(query);

  const variants: string[] = [];

  function addVariant(value: string) {
    const normalized = normalizeQuery(value);

    if (
      normalized.length >= 3 &&
      !variants.some(
        (existing) =>
          existing.toLowerCase() ===
          normalized.toLowerCase()
      )
    ) {
      variants.push(normalized);
    }
  }

  addVariant(original);

  const withoutLeadingHouseNumber =
    original.replace(
      /^(?:no\.?\s*)?\d+[a-zA-Z]?\s*[,/-]?\s*/i,
      ""
    );

  addVariant(withoutLeadingHouseNumber);

  const segments = original
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean);

  if (segments.length >= 2) {
    addVariant(
      segments.slice(-2).join(", ")
    );
  }

  if (segments.length >= 3) {
    addVariant(
      segments[segments.length - 2]
    );
  }

  return variants.slice(0, 4);
}

const REJECTED_DISPATCH_ADDRESS_TYPES =
  new Set([
    "country",
    "state",
    "region",
    "province",
    "county",
    "state_district",
  ]);

function isDispatchUsableResult(
  result: NominatimResult
) {
  const addressType =
    result.addresstype?.toLowerCase() ??
    result.type?.toLowerCase() ??
    "";

  return !REJECTED_DISPATCH_ADDRESS_TYPES.has(
    addressType
  );
}

function parseCandidate(
  result: NominatimResult,
  matchQuality: AddressGeocodingMatchQuality,
  matchedQuery: string
): AddressGeocodingCandidate | null {
  if (!isDispatchUsableResult(result)) {
    return null;
  }

  const latitude = Number(result.lat);
  const longitude = Number(result.lon);
  const displayName = result.display_name?.trim();

  if (
    !displayName ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  const id =
    result.place_id !== undefined
      ? String(result.place_id)
      : `${result.osm_type ?? "place"}-${result.osm_id ?? displayName}`;

  return {
    id,
    displayName,
    latitude,
    longitude,
    matchQuality,
    matchedQuery,
  };
}

async function requestCandidates(
  query: string,
  matchQuality: AddressGeocodingMatchQuality
): Promise<AddressGeocodingCandidate[]> {
  const elapsed = Date.now() - lastRequestAt;

  if (elapsed < MIN_REQUEST_INTERVAL_MS) {
    await wait(
      MIN_REQUEST_INTERVAL_MS - elapsed
    );
  }

  const controller = new AbortController();

  const timeoutId = window.setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const url = new URL(SEARCH_ENDPOINT);

  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("countrycodes", "ng");
  url.searchParams.set("limit", "5");

  lastRequestAt = Date.now();

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new AddressGeocodingError(
        "UNAVAILABLE",
        "Address search is temporarily unavailable."
      );
    }

    const payload: unknown =
      await response.json();

    if (!Array.isArray(payload)) {
      throw new AddressGeocodingError(
        "INVALID_RESPONSE",
        "Address search returned an unexpected response."
      );
    }

    return payload
      .map((item) =>
        parseCandidate(
          item as NominatimResult,
          matchQuality,
          query
        )
      )
      .filter(
        (
          candidate
        ): candidate is AddressGeocodingCandidate =>
          candidate !== null
      );
  } catch (error) {
    if (error instanceof AddressGeocodingError) {
      throw error;
    }

    if (
      error instanceof DOMException &&
      error.name === "AbortError"
    ) {
      throw new AddressGeocodingError(
        "UNAVAILABLE",
        "Address search took too long. Try again."
      );
    }

    throw new AddressGeocodingError(
      "UNAVAILABLE",
      "Address search is temporarily unavailable."
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function searchAddress(
  query: string
): Promise<AddressGeocodingCandidate[]> {
  const normalizedQuery = normalizeQuery(query);

  if (normalizedQuery.length < 3) {
    throw new AddressGeocodingError(
      "QUERY_TOO_SHORT",
      "Enter a little more of the address."
    );
  }

  const key = cacheKey(normalizedQuery);
  const cached = memoryCache.get(key);

  if (cached) {
    return cached;
  }

  const searchQueries =
    createSearchQueries(normalizedQuery);

  for (
    let index = 0;
    index < searchQueries.length;
    index += 1
  ) {
    const searchQuery = searchQueries[index];

    const candidates =
      await requestCandidates(
        searchQuery,
        index === 0 ? "exact" : "broadened"
      );

    if (candidates.length > 0) {
      memoryCache.set(key, candidates);
      return candidates;
    }
  }

  throw new AddressGeocodingError(
    "NO_RESULTS",
    "We couldn't locate this closely enough for rider pickup. Try a nearby road, landmark or business name, then place the exact pin on the map."
  );
}

export const addressGeocodingAttribution =
  "Address data © OpenStreetMap contributors";

