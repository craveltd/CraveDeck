import {
  Map,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type MapMouseEvent,
} from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-csp-worker.js?url";
import "maplibre-gl/dist/maplibre-gl.css";

import { useEffect, useRef } from "react";

setWorkerUrl(workerUrl);

const MAP_STYLE_URL =
  import.meta.env.VITE_CRAVE_MAP_STYLE_URL ??
  ("https://" + "tiles.openfreemap.org/styles/liberty");

const DEFAULT_CENTER: [number, number] = [
  7.019668,
  4.844559,
];

export type PickupMapCoordinate = {
  latitude: number;
  longitude: number;
};

type PickupMapCanvasProps = {
  focusLocation?: PickupMapCoordinate | null;
  pickupLocation?: PickupMapCoordinate | null;
  onPickupChange?: (coordinate: PickupMapCoordinate) => void;
};

function createPickupMarkerElement() {
  const marker = document.createElement("div");

  marker.setAttribute("aria-label", "Pickup point");
  marker.style.width = "34px";
  marker.style.height = "34px";
  marker.style.borderRadius = "50% 50% 50% 8px";
  marker.style.background = "#141516";
  marker.style.border = "3px solid #F6F1E8";
  marker.style.boxShadow = "0 4px 14px rgba(20, 21, 22, 0.28)";
  marker.style.transform = "rotate(-45deg)";
  marker.style.cursor = "grab";

  const center = document.createElement("div");

  center.style.position = "absolute";
  center.style.width = "10px";
  center.style.height = "10px";
  center.style.borderRadius = "999px";
  center.style.background = "#F6F1E8";
  center.style.left = "50%";
  center.style.top = "50%";
  center.style.transform = "translate(-50%, -50%)";

  marker.appendChild(center);

  return marker;
}

export default function PickupMapCanvas({
  focusLocation = null,
  pickupLocation = null,
  onPickupChange,
}: PickupMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onPickupChangeRef = useRef(onPickupChange);

  useEffect(() => {
    onPickupChangeRef.current = onPickupChange;
  }, [onPickupChange]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container || mapRef.current) {
      return;
    }

    const initialCenter: [number, number] = focusLocation
      ? [focusLocation.longitude, focusLocation.latitude]
      : DEFAULT_CENTER;

    const map = new Map({
      container,
      style: MAP_STYLE_URL,
      center: initialCenter,
      zoom: focusLocation ? 17 : 13,
      attributionControl: {},
    });

    map.addControl(
      new NavigationControl({
        showCompass: false,
      }),
      "top-right"
    );

    const handleMapClick = (event: MapMouseEvent) => {
      onPickupChangeRef.current?.({
        latitude: event.lngLat.lat,
        longitude: event.lngLat.lng,
      });
    };

    map.on("click", handleMapClick);

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });

    resizeObserver.observe(container);

    requestAnimationFrame(() => {
      map.resize();
    });

    return () => {
      resizeObserver.disconnect();
      map.off("click", handleMapClick);

      markerRef.current?.remove();
      markerRef.current = null;

      mapRef.current = null;
      map.remove();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;

    if (!map || !focusLocation) {
      return;
    }

    map.easeTo({
      center: [
        focusLocation.longitude,
        focusLocation.latitude,
      ],
      zoom: 17,
      duration: 700,
    });
  }, [focusLocation]);

  useEffect(() => {
    const map = mapRef.current;
    const target = pickupLocation ?? focusLocation;

    if (!map || !target) {
      return;
    }

    if (!markerRef.current) {
      const marker = new Marker({
        element: createPickupMarkerElement(),
        draggable: true,
        anchor: "bottom",
      });

      marker.on("dragend", () => {
        const position = marker.getLngLat();

        onPickupChangeRef.current?.({
          latitude: position.lat,
          longitude: position.lng,
        });
      });

      markerRef.current = marker;
    }

    markerRef.current
      .setLngLat([
        target.longitude,
        target.latitude,
      ])
      .addTo(map);
  }, [focusLocation, pickupLocation]);

  return (
    <div
      ref={containerRef}
      aria-label="Pickup location map"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        minWidth: 0,
        minHeight: 0,
      }}
    />
  );
}
