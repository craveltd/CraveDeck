import { RevealText } from "../../../design-system/motion/Motion";
import {
  ArrowLeft,
  Check,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
} from "lucide-react";
import {
  FormEvent,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";

import PickupMapCanvas from "../components/PickupMapCanvas";
import {
  AddressGeocodingError,
  type AddressGeocodingCandidate,
  searchAddress,
} from "../services/addressGeocoding";
import {
  DeviceLocationError,
  findBestDeviceLocation,
} from "../services/deviceGeolocation";
import {
  type Coordinates,
  useVendorOnboardingDraft,
} from "../state/useVendorOnboardingDraft";

const MAX_DEVICE_BRANCH_DISTANCE_METERS = 3000;

function distanceBetweenCoordinatesMeters(
  first: Coordinates,
  second: Coordinates
) {
  const earthRadiusMeters = 6371000;

  const toRadians = (degrees: number) =>
    (degrees * Math.PI) / 180;

  const latitudeDelta = toRadians(
    second.latitude - first.latitude
  );
  const longitudeDelta = toRadians(
    second.longitude - first.longitude
  );

  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);

  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;

  const angularDistance =
    2 *
    Math.atan2(
      Math.sqrt(haversine),
      Math.sqrt(1 - haversine)
    );

  return earthRadiusMeters * angularDistance;
}

export default function PickupLocationPage() {
  const navigate = useNavigate();

  const branchName = useVendorOnboardingDraft(
    (state) => state.branchName
  );
  const branchAddress = useVendorOnboardingDraft(
    (state) => state.branchAddress
  );
  const branchLocation = useVendorOnboardingDraft(
    (state) => state.branchLocation
  );
  const branchLocationSource = useVendorOnboardingDraft(
    (state) => state.branchLocationSource
  );
  const savedPickupLocation = useVendorOnboardingDraft(
    (state) => state.pickupLocation
  );
  const savedPickupInstructions = useVendorOnboardingDraft(
    (state) => state.pickupInstructions
  );

  const setBranchIdentity = useVendorOnboardingDraft(
    (state) => state.setBranchIdentity
  );
  const setBranchLocation = useVendorOnboardingDraft(
    (state) => state.setBranchLocation
  );
  const setPickupLocation = useVendorOnboardingDraft(
    (state) => state.setPickupLocation
  );
  const savePickupInstructions = useVendorOnboardingDraft(
    (state) => state.setPickupInstructions
  );

  const initialLocationRef = useRef<Coordinates | null>(
    savedPickupLocation ?? branchLocation
  );

  const addressReferenceLocationRef =
    useRef<Coordinates | null>(
      branchLocationSource === "address-search"
        ? branchLocation
        : null
    );

  const [candidate, setCandidate] = useState<Coordinates | null>(
    initialLocationRef.current
  );

  const [isEditingAddress, setIsEditingAddress] =
    useState(false);
  const [addressQuery, setAddressQuery] =
    useState(branchAddress);
  const [addressResults, setAddressResults] =
    useState<AddressGeocodingCandidate[]>([]);
  const [isSearchingAddress, setIsSearchingAddress] =
    useState(false);
  const [addressSearchError, setAddressSearchError] =
    useState("");
  const [pickupInstructions, setPickupInstructions] = useState(
    savedPickupInstructions
  );
  const [isLocating, setIsLocating] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(
    savedPickupLocation !== null
  );
  const mapStatus = "";
  const [error, setError] = useState("");

  async function handleAddressSearch() {
    setAddressSearchError("");
    setIsSearchingAddress(true);

    try {
      const results = await searchAddress(addressQuery);

      setAddressResults(results);
    } catch (searchError) {
      setAddressResults([]);

      if (searchError instanceof AddressGeocodingError) {
        setAddressSearchError(searchError.message);
      } else {
        setAddressSearchError(
          "We couldn't search that address right now."
        );
      }
    } finally {
      setIsSearchingAddress(false);
    }
  }

  function selectAddressCandidate(
    result: AddressGeocodingCandidate
  ) {
    const location: Coordinates = {
      latitude: result.latitude,
      longitude: result.longitude,
    };

    setBranchIdentity({
      branchName,
      branchAddress: result.displayName,
    });

    setBranchLocation(
      location,
      "address-search"
    );

    addressReferenceLocationRef.current =
      location;

    setCandidate(location);
    setIsConfirmed(false);
    setError("");

    setAddressQuery(result.displayName);
    setAddressResults([]);
    setAddressSearchError("");
    setIsEditingAddress(false);
  }

  async function useCurrentLocation() {
    setError("");
    setIsConfirmed(false);
    setIsLocating(true);

    try {
      const observation =
        await findBestDeviceLocation();

      if (observation.accuracyMeters > 200) {
        const roundedAccuracy =
          Math.round(
            observation.accuracyMeters
          );

        setError(
          `Your device can only place you within about ${roundedAccuracy} m. Search your branch address or choose the pickup point manually on the map.`
        );

        return;
      }

      const location: Coordinates = {
        latitude: observation.latitude,
        longitude: observation.longitude,
        accuracyMeters:
          observation.accuracyMeters,
      };

      const addressReference =
        addressReferenceLocationRef.current;

      if (addressReference) {
        const distanceMeters =
          distanceBetweenCoordinatesMeters(
            addressReference,
            location
          );

        if (
          distanceMeters >
          MAX_DEVICE_BRANCH_DISTANCE_METERS
        ) {
          const distanceKilometers =
            Math.max(
              1,
              Math.round(
                distanceMeters / 1000
              )
            );

          setError(
            `Your device appears about ${distanceKilometers} km from this branch address. We kept the branch area instead. Search the address again or place the pickup pin manually.`
          );

          return;
        }
      }

      setBranchLocation(
        location,
        "device"
      );

      setCandidate(location);

      setError("");
    } catch (locationError) {
      if (
        locationError instanceof
        DeviceLocationError
      ) {
        setError(locationError.message);
      } else {
        setError(
          "We couldn't determine your location right now."
        );
      }
    } finally {
      setIsLocating(false);
    }
  }
  function handleConfirm(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!candidate) {
      setError(
        "Place the pickup pin on the map before confirming."
      );
      return;
    }

    setPickupLocation(candidate);
    savePickupInstructions(pickupInstructions.trim());

    setError("");
    setIsConfirmed(true);
    navigate("/onboarding/hours");
  }

  return (
    <main className="min-h-[100dvh] bg-background text-foreground">
      <div className="grid min-h-[100dvh] lg:grid-cols-[0.78fr_1.22fr]">
        <section className="relative flex min-h-[100dvh] flex-col border-r border-border bg-surface-interactive px-6 py-7 sm:px-10 lg:px-12 xl:px-16">
          <header className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-[-0.045em]">
                CRAVE
              </span>

              <span className="text-xs font-semibold text-muted-foreground">
                Deck
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate("/onboarding/branch")}
              className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          </header>

          <div className="flex flex-1 items-center">
            <div className="w-full max-w-[494px] my-6 rounded-[28px] border border-border bg-card p-8 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.18)]">
              <div className="mb-7">
                <div className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-surface-subtle">
                  <MapPin className="h-5 w-5" />
                </div>

                <span className="mb-4 block w-fit rounded-full bg-surface-subtle px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Step 4</span>
                <RevealText as="h1" className="text-[40px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[48px]" text="Exact pickup point." />

                <p className="crave-fade-late mt-4 max-w-sm text-[15px] leading-6 text-muted-foreground">
                  Put the pin where a rider should actually meet you.
                </p>
              </div>

              <div className="mb-6 border-y border-border py-4">
                <p className="text-sm font-semibold">
                  {branchName || "Your branch"}
                </p>

                <div className="mt-3 flex items-start justify-between gap-5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                      Branch address
                    </p>

                    <p className="mt-1 max-w-sm text-sm leading-5">
                      {branchAddress ||
                        "No branch address added yet."}
                    </p>
                  </div>

                  {!isEditingAddress && (
                    <button
                      type="button"
                      onClick={() => {
                        setAddressQuery(branchAddress);
                        setAddressResults([]);
                        setAddressSearchError("");
                        setIsEditingAddress(true);
                      }}
                      className="shrink-0 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
                    >
                      {branchAddress ? "Change" : "Add"}
                    </button>
                  )}
                </div>

                {isEditingAddress && (
                  <div className="mt-4 border-t border-border pt-4">
                    <label
                      htmlFor="branch-address-search"
                      className="sr-only"
                    >
                      Search branch address
                    </label>

                    <div className="flex gap-2">
                      <input
                        id="branch-address-search"
                        value={addressQuery}
                        onChange={(event) => {
                          setAddressQuery(event.target.value);
                          setAddressSearchError("");
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            void handleAddressSearch();
                          }
                        }}
                        autoComplete="street-address"
                        placeholder="Road, landmark or business name"
                        className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 text-sm outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          void handleAddressSearch();
                        }}
                        disabled={isSearchingAddress}
                        className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-foreground px-4 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-wait disabled:opacity-50"
                      >
                        <Search className="h-4 w-4" />

                        {isSearchingAddress
                          ? "Searching..."
                          : "Search"}
                      </button>
                    </div>

                    <p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">
                      Search by road, landmark or business name.
                      You will still confirm the exact rider entrance
                      on the map.
                    </p>

                    {addressSearchError && (
                      <p
                        role="alert"
                        className="mt-3 text-sm leading-5 text-destructive"
                      >
                        {addressSearchError}
                      </p>
                    )}

                    {addressResults.length > 0 && (
                      <div className="mt-4 border-y border-border">
                        {addressResults.map((result) => (
                          <button
                            key={result.id}
                            type="button"
                            onClick={() => {
                              selectAddressCandidate(result);
                            }}
                            className="flex w-full items-start border-b border-border px-1 py-3 text-left text-sm leading-5 transition last:border-b-0 hover:bg-surface-interactive"
                          >
                            <MapPin className="mr-3 mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                            <span>
                              {result.displayName}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setAddressQuery(branchAddress);
                        setAddressResults([]);
                        setAddressSearchError("");
                        setIsEditingAddress(false);
                      }}
                      className="mt-4 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
                    >
                      Keep current address
                    </button>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleConfirm}
                className="crave-stagger space-y-5"
              >
                <button
                  type="button"
                  onClick={useCurrentLocation}
                  disabled={isLocating}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 text-sm font-semibold transition hover:bg-surface-interactive disabled:cursor-wait disabled:opacity-60"
                >
                  <LocateFixed className="h-4 w-4" />

                  {isLocating
                    ? "Finding your location..."
                    : "Use my current location"}
                </button>

                <div>
                  <label
                    htmlFor="pickup-instructions"
                    className="mb-2 block text-sm font-semibold"
                  >
                    Pickup note
                    <span className="ml-1 font-normal text-muted-foreground">
                      optional
                    </span>
                  </label>

                  <textarea
                    id="pickup-instructions"
                    value={pickupInstructions}
                    onChange={(event) => {
                      setPickupInstructions(
                        event.target.value
                      );
                      setIsConfirmed(false);
                    }}
                    rows={3}
                    placeholder="e.g. Side gate beside the pharmacy"
                    className="w-full resize-none rounded-xl border border-input bg-surface-subtle focus:bg-card px-4 py-3 text-sm leading-5 text-card-foreground outline-none transition focus:border-foreground/40 focus:ring-2 focus:ring-ring/15"
                  />
                </div>

                {candidate && (
                  <div className="flex items-start gap-3 border-y border-border py-4">
                    <Navigation className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        Pickup coordinate
                      </p>

                      <p className="mt-1 font-mono text-xs leading-5">
                        {candidate.latitude.toFixed(6)},{" "}
                        {candidate.longitude.toFixed(6)}
                      </p>
                    </div>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="text-sm leading-5 text-destructive"
                  >
                    {error}
                  </p>
                )}

                {isConfirmed && (
                  <div
                    aria-live="polite"
                    className="flex items-center gap-2 text-sm font-medium"
                  >
                    <Check className="h-4 w-4" />
                    Pickup point confirmed.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!candidate}
                  className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-[0_12px_28px_-12px_rgba(0,0,0,0.6)] transition hover:-translate-y-0.5 disabled:shadow-none disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <MapPin className="h-4 w-4" />
                  Confirm this pickup point
                </button>
              </form>
            </div>
          </div>

          <footer className="flex items-center justify-between pb-1 text-[11px] text-muted-foreground">
            <span>Crave Deck</span>
            <span>Pickup location</span>
          </footer>
        </section>

        <section className="relative h-[55vh] min-h-[420px] overflow-hidden bg-surface-subtle lg:h-[100dvh] lg:min-h-0">
          <PickupMapCanvas
            focusLocation={branchLocation}
            pickupLocation={candidate}
            onPickupChange={(location) => {
              setCandidate(location);
              setIsConfirmed(false);
              setError("");
            }}
          />

          <div className="pointer-events-none absolute left-5 right-5 top-5 z-10 flex items-start justify-between gap-4">
            <div className="pointer-events-auto max-w-[330px] border border-border bg-background/95 px-4 py-3 shadow-sm backdrop-blur-sm">
              <p className="text-sm font-semibold">
                {candidate
                  ? "Move the pin to the entrance."
                  : "Choose a starting point."}
              </p>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Drag the marker or click the map where riders should stop.
              </p>
            </div>
          </div>

          {mapStatus && (
            <div
              role="status"
              className="absolute bottom-5 left-5 right-16 z-10 border border-border bg-background/95 px-4 py-3 text-sm shadow-sm backdrop-blur-sm"
            >
              {mapStatus}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}













