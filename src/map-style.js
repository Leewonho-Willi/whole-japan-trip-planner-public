const regionFillColor = ["match", ["get", "id"],
  1, "#7fc8d6",
  2, "#8fd3a8", 3, "#8fd3a8", 4, "#8fd3a8", 5, "#8fd3a8", 6, "#8fd3a8", 7, "#8fd3a8",
  8, "#f2c36b", 9, "#f2c36b", 10, "#f2c36b", 11, "#f2c36b", 12, "#f2c36b", 13, "#f2c36b", 14, "#f2c36b",
  15, "#b7a7e8", 16, "#b7a7e8", 17, "#b7a7e8", 18, "#b7a7e8", 19, "#b7a7e8", 20, "#b7a7e8", 21, "#b7a7e8", 22, "#b7a7e8", 23, "#b7a7e8",
  24, "#f09aa6", 25, "#f09aa6", 26, "#f09aa6", 27, "#f09aa6", 28, "#f09aa6", 29, "#f09aa6", 30, "#f09aa6",
  31, "#efb17c", 32, "#efb17c", 33, "#efb17c", 34, "#efb17c", 35, "#efb17c",
  36, "#c9d96a", 37, "#c9d96a", 38, "#c9d96a", 39, "#c9d96a",
  40, "#73c9b7", 41, "#73c9b7", 42, "#73c9b7", 43, "#73c9b7", 44, "#73c9b7", 45, "#73c9b7", 46, "#73c9b7",
  47, "#82b7ef",
  "#ccd5d1"
];

const regionLineColor = ["match", ["get", "id"],
  1, "#4a9fb0",
  2, "#5ba774", 3, "#5ba774", 4, "#5ba774", 5, "#5ba774", 6, "#5ba774", 7, "#5ba774",
  8, "#c79738", 9, "#c79738", 10, "#c79738", 11, "#c79738", 12, "#c79738", 13, "#c79738", 14, "#c79738",
  15, "#8676bd", 16, "#8676bd", 17, "#8676bd", 18, "#8676bd", 19, "#8676bd", 20, "#8676bd", 21, "#8676bd", 22, "#8676bd", 23, "#8676bd",
  24, "#bf6875", 25, "#bf6875", 26, "#bf6875", 27, "#bf6875", 28, "#bf6875", 29, "#bf6875", 30, "#bf6875",
  31, "#bf7d45", 32, "#bf7d45", 33, "#bf7d45", 34, "#bf7d45", 35, "#bf7d45",
  36, "#97a735", 37, "#97a735", 38, "#97a735", 39, "#97a735",
  40, "#3c9b8b", 41, "#3c9b8b", 42, "#3c9b8b", 43, "#3c9b8b", 44, "#3c9b8b", 45, "#3c9b8b", 46, "#3c9b8b",
  47, "#4f86bf",
  "#8fa09a"
];

window.TripMapStyle = {
  version: 8,
  name: "Japan planning base",
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: {
    openmaptiles: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    japanPlaces: {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: window.TripPlaces.filter((place) => place.nameKo !== "일본").map((place) => ({
          type: "Feature",
          properties: { nameKo: place.nameKo, nameJa: place.nameJa, labelZoom: place.labelZoom || 6 },
          geometry: { type: "Point", coordinates: place.center }
        }))
      }
    },
    japanPrefectures: { type: "geojson", data: window.JapanPrefectures }
  },
  layers: [
    { id: "background", type: "background", paint: { "background-color": "#d5ddda" } },
    { id: "water", type: "fill", source: "openmaptiles", "source-layer": "water", paint: { "fill-color": "#b9c8c7" } },
    { id: "landcover", type: "fill", source: "openmaptiles", "source-layer": "landcover", minzoom: 4, paint: { "fill-color": "#cbd5d0", "fill-opacity": 0.52 } },
    { id: "park", type: "fill", source: "openmaptiles", "source-layer": "park", minzoom: 8, paint: { "fill-color": "#bdcec3", "fill-opacity": 0.62 } },
    {
      id: "japan-prefecture-region-fills",
      type: "fill",
      source: "japanPrefectures",
      paint: { "fill-color": regionFillColor, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 4, 0.25, 8, 0.18, 12, 0.1] }
    },
    {
      id: "japan-prefecture-region-lines",
      type: "line",
      source: "japanPrefectures",
      paint: { "line-color": regionLineColor, "line-width": ["interpolate", ["linear"], ["zoom"], 4, 0.55, 9, 1.1, 13, 1.7], "line-opacity": 0.5 }
    },
    { id: "boundary-country", type: "line", source: "openmaptiles", "source-layer": "boundary", filter: ["all", ["==", ["get", "admin_level"], 2]], paint: { "line-color": "#8d9995", "line-width": ["interpolate", ["linear"], ["zoom"], 3, 0.5, 8, 1.2], "line-opacity": 0.42 } },
    { id: "building", type: "fill", source: "openmaptiles", "source-layer": "building", minzoom: 14, paint: { "fill-color": "#a9b4b0", "fill-opacity": 0.72 } },
    { id: "building-outline", type: "line", source: "openmaptiles", "source-layer": "building", minzoom: 15, paint: { "line-color": "#8d9894", "line-width": ["interpolate", ["linear"], ["zoom"], 15, 0.25, 18, 0.9], "line-opacity": 0.52 } },
    { id: "road-minor", type: "line", source: "openmaptiles", "source-layer": "transportation", minzoom: 12, filter: ["in", ["get", "class"], ["literal", ["minor", "service", "track", "path"]]], paint: { "line-color": "#f1f3ef", "line-width": ["interpolate", ["linear"], ["zoom"], 12, 0.35, 16, 1.5], "line-opacity": 0.72 } },
    { id: "road-main", type: "line", source: "openmaptiles", "source-layer": "transportation", minzoom: 6, filter: ["in", ["get", "class"], ["literal", ["motorway", "trunk", "primary", "secondary", "tertiary"]]], paint: { "line-color": "#ffffff", "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.45, 10, 1.1, 14, 3.2], "line-opacity": 0.8 } },
    { id: "rail", type: "line", source: "openmaptiles", "source-layer": "transportation", minzoom: 9, filter: ["==", ["get", "class"], "rail"], paint: { "line-color": "#7b8783", "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.4, 14, 1.2], "line-opacity": 0.55 } },
    { id: "housenumber-labels", type: "symbol", source: "openmaptiles", "source-layer": "housenumber", minzoom: 17, layout: { "text-field": ["get", "housenumber"], "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 17, 9, 19, 11], "text-allow-overlap": false }, paint: { "text-color": "#5d6965", "text-halo-color": "#edf3f0", "text-halo-width": 1 } },
    { id: "road-name-labels", type: "symbol", source: "openmaptiles", "source-layer": "transportation_name", minzoom: 13, filter: ["has", "name"], layout: { "symbol-placement": "line", "text-field": ["coalesce", ["get", "name:ja"], ["get", "name"], ["get", "ref"]], "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 13, 10, 17, 13], "text-padding": 2 }, paint: { "text-color": "#4e5c57", "text-halo-color": "#f2f6f4", "text-halo-width": 1.2 } },
    { id: "japan-municipality-labels", type: "symbol", source: "openmaptiles", "source-layer": "place", minzoom: 8, filter: ["all", ["==", ["get", "iso_a2"], "JP"], ["in", ["get", "class"], ["literal", ["city", "town", "village"]]]], layout: { "text-field": ["coalesce", ["get", "name:ja"], ["get", "name"]], "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 8, 11, 12, 15], "text-anchor": "center", "text-allow-overlap": false, "text-padding": 8 }, paint: { "text-color": "#22302c", "text-halo-color": "#eef4f1", "text-halo-width": 1.5 } },
    { id: "japan-district-labels", type: "symbol", source: "openmaptiles", "source-layer": "place", minzoom: 11, filter: ["all", ["==", ["get", "iso_a2"], "JP"], ["in", ["get", "class"], ["literal", ["suburb", "quarter", "neighbourhood"]]]], layout: { "text-field": ["coalesce", ["get", "name:ja"], ["get", "name"]], "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 11, 10, 15, 13], "text-anchor": "center", "text-allow-overlap": false, "text-padding": 6 }, paint: { "text-color": "#65716d", "text-halo-color": "#edf3f0", "text-halo-width": 1.2 } },
    { id: "japan-place-labels", type: "symbol", source: "japanPlaces", minzoom: 4, layout: { "text-field": ["format", ["get", "nameKo"], { "font-scale": 1 }, "\n", {}, ["get", "nameJa"], { "font-scale": 0.72 }], "text-font": ["Noto Sans Regular"], "text-size": ["interpolate", ["linear"], ["zoom"], 4, 11, 10, 14, 14, 17], "text-anchor": "top", "text-offset": [0, 0.65], "text-allow-overlap": false }, paint: { "text-color": "#26322f", "text-halo-color": "#eef4f1", "text-halo-width": 1.4 } }
  ]
};
