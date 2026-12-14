(function () {
  const providers = {
    mapLibreOpenFreeMap: {
      createMap(containerId, options) {
        const map = new maplibregl.Map({
          container: containerId,
          style: window.TripMapStyle,
          center: options.center,
          zoom: options.zoom,
          pitch: options.pitch || 0,
          bearing: options.bearing || 0,
          maxBounds: options.maxBounds,
          attributionControl: false
        });

        map.addControl(new maplibregl.NavigationControl({ showCompass: false, visualizePitch: false }), "bottom-right");
        map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");

        let activeMarker = null;
        let activeAttractionPopup = null;
        let attractionMarkers = [];
        let lastActiveCategories = new Set();
        let lastVisibleIds = null;

        const t = (key, params) => window.TripI18n?.t(key, params) || key;

        function escapeHtml(value) {
          return String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#039;"
          }[char]));
        }

        return {
          raw: map,
          flyTo(location) {
            map.flyTo({ center: location.center, zoom: location.zoom || 11, speed: 1.15, curve: 1.25, essential: true });
          },
          addMarker(location) {
            if (activeMarker) activeMarker.remove();
            const element = document.createElement("div");
            element.className = "map-marker";
            activeMarker = new maplibregl.Marker({ element, anchor: "center" })
              .setLngLat(location.center)
              .setPopup(new maplibregl.Popup({ offset: 18 }).setHTML(`<strong>${location.nameKo}</strong><br>${location.nameJa}`))
              .addTo(map);
            activeMarker.togglePopup();
            return activeMarker;
          },
          removeLayer() {
            if (activeMarker) {
              activeMarker.remove();
              activeMarker = null;
            }
          },
          addAttractions(attractions, categories) {
            const categoryById = new Map(categories.map((category) => [category.id, category]));
            const overlapCounts = new Map();
            const overlapIndexes = new Map();

            attractions.forEach((attraction) => {
              const key = overlapKey(attraction.center);
              overlapCounts.set(key, (overlapCounts.get(key) || 0) + 1);
            });

            function overlapKey(center) {
              return `${center[0].toFixed(4)},${center[1].toFixed(4)}`;
            }

            function markerCenter(attraction) {
              const key = overlapKey(attraction.center);
              const total = overlapCounts.get(key) || 1;
              if (total < 2) return attraction.center;

              const index = overlapIndexes.get(key) || 0;
              overlapIndexes.set(key, index + 1);
              const angle = (Math.PI * 2 * index) / total;
              const radius = 0.00026 + Math.floor(index / 8) * 0.00012;
              return [
                attraction.center[0] + Math.cos(angle) * radius,
                attraction.center[1] + Math.sin(angle) * radius * 0.82
              ];
            }

            attractionMarkers = attractions.map((attraction) => {
              const category = categoryById.get(attraction.category);
              const element = document.createElement("button");
              element.type = "button";
              element.className = "attraction-marker";
              element.style.setProperty("--marker-color", category ? category.color : "#52615c");
              element.dataset.category = attraction.category;
              element.textContent = category ? category.icon : "?";
              element.title = `${attraction.nameKo} - ${category ? category.label : attraction.category}`;

              const imageStyle = attraction.imageUrl
                ? ` style="background-image: url('${escapeHtml(attraction.imageUrl)}')"`
                : "";
              const imageLabel = attraction.imageUrl ? "" : `<span>${escapeHtml(attraction.nameKo)}</span>`;
              const mapsUrl = attraction.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(attraction.nameKo + " " + attraction.area)}`;
              const popup = new maplibregl.Popup({
                anchor: "bottom",
                closeButton: false,
                closeOnClick: false,
                maxWidth: "284px",
                offset: [0, -18]
              }).setHTML(
                `<div class="popup-card">` +
                `<button class="popup-close-button" type="button" data-close-popup="${escapeHtml(attraction.id)}" title="${escapeHtml(t("popup.close"))}">×</button>` +
                `<div class="popup-photo" data-seed="${escapeHtml(attraction.imageSeed || attraction.category)}"${imageStyle}>${imageLabel}</div>` +
                `<div class="popup-title">${escapeHtml(attraction.nameKo)}</div>` +
                `<div class="popup-ja">${escapeHtml(attraction.nameJa)}</div>` +
                `<div class="popup-meta">${escapeHtml(category ? category.label : attraction.category)} · ${escapeHtml(attraction.area)}</div>` +
                `<div class="popup-note">${escapeHtml(attraction.note)}</div>` +
                `<div class=popup-rating><strong>${escapeHtml(attraction.ratingText || t(popup.rating))}</strong><span>${escapeHtml(attraction.reviewText || t(popup.review))}</span></div>` +
                `<a class="popup-link" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(t("popup.maps"))}</a>` +
                `<button class="popup-link secondary" type="button" data-wiki-attraction="${escapeHtml(attraction.id)}">${escapeHtml(t("popup.wiki"))}</button>` +
                `<div class="wiki-panel" data-wiki-panel="${escapeHtml(attraction.id)}" hidden></div>` +
                `<div class="popup-actions">` +
                `<button class="popup-action" type="button" data-favorite-attraction="${escapeHtml(attraction.id)}">${escapeHtml(t("popup.favorite"))}</button>` +
                `<button class="popup-action primary" type="button" data-add-attraction="${escapeHtml(attraction.id)}">${escapeHtml(t("popup.add"))}</button>` +
                `</div>` +
                `</div>`
              );

              const marker = new maplibregl.Marker({ element, anchor: "center" })
                .setLngLat(markerCenter(attraction))
                .setPopup(popup)
                .addTo(map);

              popup.on("open", () => {
                if (activeAttractionPopup && activeAttractionPopup !== popup) activeAttractionPopup.remove();
                activeAttractionPopup = popup;
                const closeButton = popup.getElement()?.querySelector("[data-close-popup]");
                closeButton?.addEventListener("click", () => popup.remove(), { once: true });
              });
              popup.on("close", () => {
                if (activeAttractionPopup === popup) activeAttractionPopup = null;
              });

              return { marker, element, attraction };
            });
            map.on("zoomend", () => this.setAttractionFilter(lastActiveCategories, lastVisibleIds));
          },
          setAttractionCategories(activeCategories) {
            this.setAttractionFilter(activeCategories, null);
          },
          setAttractionFilter(activeCategories, visibleIds) {
            lastActiveCategories = new Set(activeCategories);
            lastVisibleIds = visibleIds || null;
            const currentZoom = map.getZoom();
            attractionMarkers.forEach(({ element, attraction }) => {
              const categoryVisible = activeCategories.has(attraction.category);
              const listVisible = !visibleIds || visibleIds.has(attraction.id);
              const zoomVisible = currentZoom >= (attraction.minZoom || 0);
              element.classList.toggle("is-hidden", !(categoryVisible && listVisible && zoomVisible));
            });
          }
        };
      }
    }
  };

  window.TripMapProviders = providers;
})();
