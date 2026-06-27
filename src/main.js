import {
    Ion,
    Viewer,
    Terrain,
    Cesium3DTileset,
    WebMapServiceImageryProvider,
    Cesium3DTileStyle,
    ScreenSpaceEventHandler,
    ScreenSpaceEventType,
    Cartographic,
    Math as CesiumMath,
} from "cesium";

import "cesium/Build/Cesium/Widgets/widgets.css";
import "./style.css";

// Cesium Ion token from .env.local
Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ION_TOKEN;

// Your uploaded LoD2 CityGML asset from Cesium Ion
const buildingAssetId = Number(import.meta.env.VITE_CESIUM_BUILDINGS_ASSET_ID);

// Create Cesium viewer with Cesium World Terrain
const viewer = new Viewer("cesiumContainer", {
    terrain: Terrain.fromWorldTerrain(),
});

// Add WMS basemap
viewer.imageryLayers.removeAll();

const wmsLayer = new WebMapServiceImageryProvider({
    url: "https://ows.terrestris.de/osm/service",
    layers: "OSM-WMS",
    parameters: {
        format: "image/png",
        transparent: false,
    },
    credit: "OpenStreetMap WMS by terrestris",
});

viewer.imageryLayers.addImageryProvider(wmsLayer);

// Load your LoD2 3D Tiles from Cesium Ion
let buildingTileset;

try {
    buildingTileset = await Cesium3DTileset.fromIonAssetId(buildingAssetId);

    buildingTileset.style = new Cesium3DTileStyle({
        color: "color('white', 0.95)",
    });

    viewer.scene.primitives.add(buildingTileset);
    await viewer.zoomTo(buildingTileset);
} catch (error) {
    console.error("Error loading LoD2 3D Tiles:", error);
}

// Extra feature: lighting and depth test
viewer.scene.globe.enableLighting = true;
viewer.scene.globe.depthTestAgainstTerrain = true;

// Extra feature: show coordinates when clicking
const coordinatesBox = document.getElementById("coordinates");

const handler = new ScreenSpaceEventHandler(viewer.scene.canvas);

handler.setInputAction((movement) => {
    const pickedPosition = viewer.scene.pickPosition(movement.position);

    if (!pickedPosition) {
        coordinatesBox.textContent = "No position selected";
        return;
    }

    const cartographic = Cartographic.fromCartesian(pickedPosition);

    const longitude = CesiumMath.toDegrees(cartographic.longitude).toFixed(6);
    const latitude = CesiumMath.toDegrees(cartographic.latitude).toFixed(6);
    const height = cartographic.height.toFixed(2);

    coordinatesBox.textContent =
        `Longitude: ${longitude}, Latitude: ${latitude}, Height: ${height} m`;
}, ScreenSpaceEventType.LEFT_CLICK);

// Button: fly back to LoD2 buildings
document.getElementById("flyToBuildings").addEventListener("click", async () => {
    if (buildingTileset) {
        await viewer.zoomTo(buildingTileset);
    }
});
