import {
  Map,
  NavigationControl,
  setWorkerUrl,
} from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-csp-worker.js?url";
import "./index.css";
import "maplibre-gl/dist/maplibre-gl.css";

setWorkerUrl(workerUrl);

const map = new Map({
  container: "map",
  style: "https://tiles.openfreemap.org/styles/liberty",
  center: [7.019668, 4.844559],
  zoom: 13,
});

map.addControl(new NavigationControl());

map.on("load", () => {
  console.log("VITE WORKER TEST: MAP LOADED");
});

map.on("error", (event) => {
  console.error(
    "VITE WORKER TEST MAP ERROR:",
    event.error
  );
});

