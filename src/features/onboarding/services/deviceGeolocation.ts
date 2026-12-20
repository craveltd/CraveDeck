export type DeviceLocationObservation = {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
};

export type DeviceLocationFailureCode =
  | "UNSUPPORTED"
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT"
  | "NO_OBSERVATION";

export class DeviceLocationError extends Error {
  readonly code: DeviceLocationFailureCode;

  constructor(
    code: DeviceLocationFailureCode,
    message: string
  ) {
    super(message);
    this.name = "DeviceLocationError";
    this.code = code;
  }
}

const OBSERVATION_WINDOW_MS = 8000;
const EXCELLENT_ACCURACY_METERS = 50;

function toObservation(
  position: GeolocationPosition
): DeviceLocationObservation {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracyMeters: position.coords.accuracy,
  };
}

function isBetterObservation(
  candidate: DeviceLocationObservation,
  current: DeviceLocationObservation | null
) {
  return (
    current === null ||
    candidate.accuracyMeters <
      current.accuracyMeters
  );
}

export function findBestDeviceLocation():
  Promise<DeviceLocationObservation> {
  if (!navigator.geolocation) {
    return Promise.reject(
      new DeviceLocationError(
        "UNSUPPORTED",
        "Location is not available in this browser."
      )
    );
  }

  return new Promise((resolve, reject) => {
    let bestObservation:
      DeviceLocationObservation | null = null;

    let settled = false;
    let watchId: number | null = null;

    const finish = (
      result:
        | {
            kind: "success";
            observation: DeviceLocationObservation;
          }
        | {
            kind: "failure";
            error: DeviceLocationError;
          }
    ) => {
      if (settled) {
        return;
      }

      settled = true;

      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }

      window.clearTimeout(timeoutId);

      if (result.kind === "success") {
        resolve(result.observation);
      } else {
        reject(result.error);
      }
    };

    const timeoutId = window.setTimeout(() => {
      if (bestObservation) {
        finish({
          kind: "success",
          observation: bestObservation,
        });

        return;
      }

      finish({
        kind: "failure",
        error: new DeviceLocationError(
          "NO_OBSERVATION",
          "Your device could not provide a usable location."
        ),
      });
    }, OBSERVATION_WINDOW_MS);

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        const observation =
          toObservation(position);

        if (
          isBetterObservation(
            observation,
            bestObservation
          )
        ) {
          bestObservation = observation;
        }

        if (
          observation.accuracyMeters <=
          EXCELLENT_ACCURACY_METERS
        ) {
          finish({
            kind: "success",
            observation,
          });
        }
      },
      (error) => {
        switch (error.code) {
          case error.PERMISSION_DENIED:
            finish({
              kind: "failure",
              error: new DeviceLocationError(
                "PERMISSION_DENIED",
                "Location permission is blocked. Allow it in your browser, then try again."
              ),
            });
            break;

          case error.POSITION_UNAVAILABLE:
            if (!bestObservation) {
              finish({
                kind: "failure",
                error: new DeviceLocationError(
                  "POSITION_UNAVAILABLE",
                  "Your device could not determine its location."
                ),
              });
            }
            break;

          case error.TIMEOUT:
            if (!bestObservation) {
              finish({
                kind: "failure",
                error: new DeviceLocationError(
                  "TIMEOUT",
                  "Finding your location took too long."
                ),
              });
            }
            break;
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: OBSERVATION_WINDOW_MS,
      }
    );
  });
}
