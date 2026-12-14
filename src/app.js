(function () {
  const config = window.TripMapConfig;
  const supabaseConfig = window.TripSupabaseConfig || {};
  const provider = window.TripMapProviders[config.provider];
  const t = (key, params) => window.TripI18n?.t(key, params) || key;
  const places = window.TripPlaces;
  const categories = window.TripCategories || [];
  const attractions = (window.TripAttractions || []).map((attraction, index) => ({
    id: attraction.id || `spot-${index}-${slugify(attraction.nameKo)}`,
    ...attraction,
    minZoom: Number.isFinite(attraction.minZoom) ? attraction.minZoom : defaultMinZoom(attraction)
  }));

  if (!provider) throw new Error(`Unknown map provider: ${config.provider}`);

  const slotLabels = {};
  Object.defineProperties(slotLabels, {
    morning: { enumerable: true, get: () => t("slot.morning") },
    lunch: { enumerable: true, get: () => t("slot.lunch") },
    afternoon: { enumerable: true, get: () => t("slot.afternoon") },
    evening: { enumerable: true, get: () => t("slot.evening") },
    night: { enumerable: true, get: () => t("slot.night") }
  });
  const slotOrder = Object.keys(slotLabels);
  const storageKey = "whole-japan-trip-planner-v1";
  const attractionById = new Map(attractions.map((attraction) => [attraction.id, attraction]));
  const travelRegions = [
    { id: "all", name: "전국", subtitle: "일본 전체 보기", center: [137.8, 37.8], zoom: 4.9, areas: [] },
    { id: "hokkaido", name: "홋카이도", subtitle: "삿포로, 오타루, 비에이, 도야", center: [142.6, 43.5], zoom: 6.2, areas: ["홋카이도", "삿포로", "아사히카와", "하코다테", "삿포로 근교"] },
    { id: "tohoku", name: "도호쿠", subtitle: "아오모리, 센다이, 야마가타, 후쿠시마", center: [140.7, 39.0], zoom: 6.1, areas: ["도호쿠", "아오모리", "아키타", "센다이", "미야기", "야마가타", "후쿠시마", "미야기/야마가타"] },
    { id: "kanto", name: "간토", subtitle: "도쿄, 요코하마, 가마쿠라, 닛코", center: [139.6, 35.8], zoom: 7.2, areas: ["도쿄", "도쿄 근교", "요코하마", "가마쿠라", "하코네", "후지산", "이바라키", "사이타마", "치바", "도치기", "군마", "야마나시"] },
    { id: "chubu", name: "주부·호쿠리쿠", subtitle: "나고야, 가나자와, 나가노, 도야마", center: [137.4, 36.0], zoom: 6.5, areas: ["나고야", "아이치", "기후", "나가노", "도야마", "가나자와", "후쿠이", "시즈오카", "도야마/나가노"] },
    { id: "kansai", name: "간사이", subtitle: "교토, 오사카, 고베, 나라, 와카야마", center: [135.5, 34.8], zoom: 7.3, areas: ["교토", "오사카", "고베", "효고", "나라", "시가", "와카야마", "우지"] },
    { id: "chugoku", name: "주고쿠", subtitle: "히로시마, 오카야마, 돗토리, 시마네", center: [133.2, 34.8], zoom: 6.8, areas: ["히로시마", "오카야마", "돗토리", "시마네", "시모노세키"] },
    { id: "shikoku", name: "시코쿠", subtitle: "가가와, 에히메, 고치, 도쿠시마", center: [133.4, 33.8], zoom: 7.1, areas: ["가가와", "다카마쓰", "마쓰야마", "에히메", "고치", "도쿠시마", "에히메/고치"] },
    { id: "kyushu", name: "규슈", subtitle: "후쿠오카, 나가사키, 구마모토, 가고시마", center: [130.7, 32.7], zoom: 6.5, areas: ["후쿠오카", "기타큐슈", "나가사키", "구마모토", "오이타", "미야자키", "가고시마"] },
    { id: "okinawa", name: "오키나와", subtitle: "나하, 본섬, 미야코지마, 이시가키", center: [126.9, 25.9], zoom: 6.3, areas: ["오키나와", "나하", "미야코지마", "이시가키"] }
  ];

  const mapApi = provider.createMap("map", { ...config.initialView, maxBounds: config.maxBounds });
  const input = document.getElementById("placeSearch");
  const button = document.getElementById("searchButton");
  const status = document.getElementById("searchStatus");
  const options = document.getElementById("placeOptions");
  const filters = document.getElementById("categoryFilters");
  const targetDaySelect = document.getElementById("targetDaySelect");
  const targetSlotSelect = document.getElementById("targetSlotSelect");
  const addDayButton = document.getElementById("addDayButton");
  const clearPlanButton = document.getElementById("clearPlanButton");
  const dayTabs = document.getElementById("dayTabs");
  const scheduleList = document.getElementById("scheduleList");
  const favoriteList = document.getElementById("favoriteList");
  const favoriteCount = document.getElementById("favoriteCount");
  const routeWarning = document.getElementById("routeWarning");
  const routeHints = document.getElementById("routeHints");
  const showAllButton = document.getElementById("showAllButton");
  const showFavoritesButton = document.getElementById("showFavoritesButton");
  const showScheduleButton = document.getElementById("showScheduleButton");
  const aiRegionPicker = document.getElementById("aiRegionPicker");
  const aiRegionButton = document.getElementById("aiRegionButton");
  const aiRegionMenu = document.getElementById("aiRegionMenu");
  const aiPaceSelect = document.getElementById("aiPaceSelect");
  const aiSuggestButton = document.getElementById("aiSuggestButton");
  const aiSummary = document.getElementById("aiSummary");
  const cloudSaveButton = document.getElementById("cloudSaveButton");
  const cloudLoadButton = document.getElementById("cloudLoadButton");
  const cloudShareCode = document.getElementById("cloudShareCode");
  const cloudState = document.getElementById("cloudState");
  const cloudSummary = document.getElementById("cloudSummary");
  const openRegionModalButton = document.getElementById("openRegionModalButton");
  const closeRegionModalButton = document.getElementById("closeRegionModalButton");
  const regionModal = document.getElementById("regionModal");
  const regionGrid = document.getElementById("regionGrid");
  const selectedRegionLabel = document.getElementById("selectedRegionLabel");
  const planCardModal = document.getElementById("planCardModal");
  const closePlanCardModalButton = document.getElementById("closePlanCardModalButton");
  const planCardTitleInput = document.getElementById("planCardTitleInput");
  const planCardThemeSelect = document.getElementById("planCardThemeSelect");
  const planCardAccentInput = document.getElementById("planCardAccentInput");
  const planCardDensitySelect = document.getElementById("planCardDensitySelect");
  const planCardShowNotes = document.getElementById("planCardShowNotes");
  const savePlanCardSettingsButton = document.getElementById("savePlanCardSettingsButton");
  const downloadPlanCardButton = document.getElementById("downloadPlanCardButton");

  const activeCategories = new Set(categories.filter((category) => category.defaultVisible).map((category) => category.id));
  let viewMode = "all";
  let selectedTravelRegion = "all";
  let cloudNotice = null;
  let state = loadState();

  places.forEach((place) => {
    const option = document.createElement("option");
    option.value = place.nameKo;
    option.label = place.nameJa;
    options.appendChild(option);
  });

  attractions.forEach((attraction) => {
    const option = document.createElement("option");
    option.value = attraction.nameKo;
    option.label = `${attraction.nameJa} · ${attraction.area}`;
    options.appendChild(option);
  });

  categories.forEach((category) => {
    const label = document.createElement("label");
    label.className = "category-filter";
    label.style.setProperty("--category-color", category.color);

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = activeCategories.has(category.id);
    checkbox.value = category.id;

    const dot = document.createElement("span");
    dot.className = "category-dot";

    const name = document.createElement("span");
    name.className = "category-name";
    name.textContent = category.label;

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) activeCategories.add(category.id);
      else activeCategories.delete(category.id);
      applyMapFilter();
    });

    label.append(checkbox, dot, name);
    filters.appendChild(label);
  });

  renderRegionPicker();
  renderTravelRegions();
  initCollapsibleSections();

  mapApi.addAttractions(attractions, categories);
  bindEvents();
  render();
  window.TripI18n?.apply(document);
  window.addEventListener("trip-language-change", () => {
    renderRegionPicker();
    renderTravelRegions();
    render();
    window.TripI18n?.apply(document);
  });

  function bindEvents() {
    button.addEventListener("click", runSearch);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        runSearch();
      }
    });

    addDayButton.addEventListener("click", () => {
      state.days.push(createDay());
      state.activeDay = state.days.length - 1;
      saveAndRender("새 일차를 추가했습니다.");
    });

    clearPlanButton.addEventListener("click", () => {
      const confirmed = confirm("일정, 찜한 장소, 메모, 공유 코드를 모두 지울까요?");
      if (!confirmed) return;
      cloudNotice = null;
      state = defaultState();
      saveAndRender("새 여행으로 초기화했습니다.");
    });

    targetDaySelect.addEventListener("change", () => {
      state.activeDay = Number(targetDaySelect.value);
      saveAndRender();
    });

    [showAllButton, showFavoritesButton, showScheduleButton].forEach((buttonElement) => {
      buttonElement.addEventListener("click", () => {
        viewMode = buttonElement.dataset.mode;
        renderViewButtons();
        applyMapFilter();
      });
    });
    showAllButton.dataset.mode = "all";
    showFavoritesButton.dataset.mode = "favorites";
    showScheduleButton.dataset.mode = "schedule";

    aiSuggestButton.addEventListener("click", addAiSuggestion);
    cloudSaveButton.addEventListener("click", saveCloudTrip);
    cloudLoadButton.addEventListener("click", loadCloudTrip);
    aiRegionButton.addEventListener("click", () => {
      const isOpen = !aiRegionMenu.hidden;
      aiRegionMenu.hidden = isOpen;
      aiRegionButton.setAttribute("aria-expanded", String(!isOpen));
    });
    openRegionModalButton.addEventListener("click", () => {
      regionModal.hidden = false;
    });
    closeRegionModalButton.addEventListener("click", () => {
      regionModal.hidden = true;
    });
    closePlanCardModalButton.addEventListener("click", () => {
      planCardModal.hidden = true;
    });
    savePlanCardSettingsButton.addEventListener("click", () => {
      savePlanCardSettings();
      planCardModal.hidden = true;
      status.textContent = "플랜카드 설정을 저장했습니다.";
    });
    downloadPlanCardButton.addEventListener("click", () => {
      savePlanCardSettings();
      planCardModal.hidden = true;
      downloadPlanCard();
    });
    regionModal.addEventListener("click", (event) => {
      if (event.target === regionModal) regionModal.hidden = true;
    });
    planCardModal.addEventListener("click", (event) => {
      if (event.target === planCardModal) planCardModal.hidden = true;
    });

    document.addEventListener("click", (event) => {
      const favoriteButton = event.target.closest("[data-favorite-attraction]");
      const addButton = event.target.closest("[data-add-attraction]");
      const removeFavoriteButton = event.target.closest("[data-remove-favorite]");
      const addFavoriteButton = event.target.closest("[data-add-favorite]");
      const removePlanButton = event.target.closest("[data-remove-plan]");
      const focusButton = event.target.closest("[data-focus-attraction]");
      const dayButton = event.target.closest("[data-day-index]");
      const regionButton = event.target.closest("[data-region-value]");
      const wikiButton = event.target.closest("[data-wiki-attraction]");
      const travelRegionButton = event.target.closest("[data-travel-region]");
      const sectionToggleButton = event.target.closest("[data-toggle-section]");
      const optimizeRouteButton = event.target.closest("[data-optimize-route]");
      const downloadPlanButton = event.target.closest("[data-download-plan]");
      const openPlanCardSettingsButton = event.target.closest("[data-open-plan-card-settings]");

      if (favoriteButton) toggleFavorite(favoriteButton.dataset.favoriteAttraction);
      if (addButton) addToSchedule(addButton.dataset.addAttraction);
      if (removeFavoriteButton) removeFavorite(removeFavoriteButton.dataset.removeFavorite);
      if (addFavoriteButton) addToSchedule(addFavoriteButton.dataset.addFavorite);
      if (removePlanButton) removeFromSchedule(removePlanButton.dataset.removePlan);
      if (focusButton) focusAttraction(focusButton.dataset.focusAttraction);
      if (wikiButton) loadOpenInfo(wikiButton.dataset.wikiAttraction, wikiButton);
      if (travelRegionButton) selectTravelRegion(travelRegionButton.dataset.travelRegion);
      if (sectionToggleButton) togglePlannerSection(sectionToggleButton);
      if (optimizeRouteButton) optimizeActiveDayRoute();
      if (downloadPlanButton) downloadPlanCard();
      if (openPlanCardSettingsButton) openPlanCardSettings();
      if (dayButton) {
        state.activeDay = Number(dayButton.dataset.dayIndex);
        saveAndRender();
      }
      if (regionButton) {
        aiRegionPicker.dataset.value = regionButton.dataset.regionValue;
        aiRegionButton.textContent = regionButton.textContent;
        aiRegionMenu.hidden = true;
        aiRegionButton.setAttribute("aria-expanded", "false");
        renderRegionPickerSelection();
      } else if (!event.target.closest("#aiRegionPicker")) {
        aiRegionMenu.hidden = true;
        aiRegionButton.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("input", (event) => {
      const noteInput = event.target.closest("[data-note-attraction]");
      if (!noteInput) return;
      updateNote(noteInput.dataset.noteAttraction, noteInput.value);
    });
  }

  function initCollapsibleSections() {
    document.querySelectorAll("[data-collapsible-section]").forEach((section, index) => {
      const title = section.querySelector(".section-title");
      if (!title || title.querySelector("[data-toggle-section]")) return;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "section-toggle";
      button.dataset.toggleSection = String(index);
      button.textContent = t("ui.collapse");
      title.appendChild(button);
    });
  }

  function togglePlannerSection(button) {
    const section = button.closest("[data-collapsible-section]");
    if (!section) return;
    const collapsed = section.classList.toggle("is-collapsed");
    button.textContent = collapsed ? t("ui.expand") : t("ui.collapse");
  }

  function renderRegionPicker() {
    aiRegionMenu.innerHTML = "";
    const areas = ["", ...Array.from(new Set(attractions.map((item) => item.area))).sort((a, b) => a.localeCompare(b, "ko"))];

    areas.forEach((area) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "custom-select-option";
      button.dataset.regionValue = area;
      button.textContent = area || "지역 전체";
      button.setAttribute("role", "option");
      aiRegionMenu.appendChild(button);
    });
    renderRegionPickerSelection();
  }

  function renderRegionPickerSelection() {
    const value = aiRegionPicker.dataset.value || "";
    aiRegionMenu.querySelectorAll(".custom-select-option").forEach((option) => {
      const selected = option.dataset.regionValue === value;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-selected", String(selected));
    });
  }

  function renderTravelRegions() {
    regionGrid.innerHTML = "";
    travelRegions.forEach((region) => {
      const count = region.id === "all" ? attractions.length : attractions.filter((item) => isAttractionInRegion(item, region)).length;
      const button = document.createElement("button");
      button.type = "button";
      button.className = `region-card${region.id === selectedTravelRegion ? " is-selected" : ""}`;
      button.dataset.travelRegion = region.id;
      button.innerHTML = `
        <span class="region-card-title">${escapeHtml(region.name)}</span>
        <span class="region-card-meta">${escapeHtml(region.subtitle)}</span>
        <span class="region-card-count">${count}곳 표시 가능</span>
      `;
      regionGrid.appendChild(button);
    });
  }

  function selectTravelRegion(regionId) {
    const region = travelRegions.find((item) => item.id === regionId) || travelRegions[0];
    selectedTravelRegion = region.id;
    selectedRegionLabel.textContent = region.id === "all" ? "전국 보기" : region.name;
    regionModal.hidden = true;
    renderTravelRegions();
    applyMapFilter();
    mapApi.flyTo({ center: region.center, zoom: region.zoom });
    status.textContent = region.id === "all" ? "일본 전체 지도로 돌아왔습니다." : `${region.name} 지역만 표시합니다.`;
  }

  function isAttractionInRegion(attraction, region) {
    if (!region || region.id === "all") return true;
    return region.areas.some((area) => attraction.area.includes(area) || area.includes(attraction.area));
  }

  function defaultMinZoom(attraction) {
    if (attraction.category === "landmark") return 4.9;
    if (attraction.category === "culture" || attraction.category === "nature") return 6.2;
    if (attraction.category === "shrine" || attraction.category === "sight") return 7.0;
    if (attraction.category === "shopping" || attraction.category === "food") return 8.2;
    if (attraction.category === "cafe" || attraction.category === "otaku" || attraction.category === "lodging" || attraction.category === "transit") return 8.8;
    if (attraction.category === "infrastructure") return 10.2;
    return 7.5;
  }

  function slugify(value) {
    return String(value).trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9가-힣ぁ-んァ-ン一-龥-]/g, "");
  }

  function createDay() {
    return { slots: { morning: [], lunch: [], afternoon: [], evening: [], night: [] } };
  }

  function defaultState() {
    return { activeDay: 0, favorites: [], days: [createDay()], notes: {}, planCard: createPlanCardSettings(), cloud: createCloudState() };
  }

  function createCloudState() {
    return { shareCode: "", editToken: "" };
  }

  function createPlanCardSettings() {
    return { title: "Japan Trip Plan", theme: "clean", accent: "#40b9a5", density: "comfortable", showNotes: true };
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved || !Array.isArray(saved.days)) return defaultState();
      saved.days = saved.days.length ? saved.days : [createDay()];
      saved.days.forEach((day) => {
        day.slots = { ...createDay().slots, ...(day.slots || {}) };
        slotOrder.forEach((slot) => {
          day.slots[slot] = (day.slots[slot] || []).filter((id) => attractionById.has(id));
        });
      });
      saved.favorites = (saved.favorites || []).filter((id) => attractionById.has(id));
      saved.activeDay = Math.min(saved.activeDay || 0, saved.days.length - 1);
      saved.notes = sanitizeNotes(saved.notes);
      saved.planCard = sanitizePlanCardSettings(saved.planCard);
      saved.cloud = hasTripContent(saved) ? { ...createCloudState(), ...(saved.cloud || {}) } : createCloudState();
      return saved;
    } catch (error) {
      return defaultState();
    }
  }

  function saveState() {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }

  function updateNote(id, value) {
    if (!attractionById.has(id)) return;
    state.notes = state.notes || {};
    const note = String(value || "").slice(0, 120);
    if (note.trim()) state.notes[id] = note;
    else delete state.notes[id];
    saveState();
  }

  function sanitizeNotes(notes) {
    const cleaned = {};
    Object.entries(notes || {}).forEach(([id, value]) => {
      if (!attractionById.has(id)) return;
      const note = String(value || "").slice(0, 120);
      if (note.trim()) cleaned[id] = note;
    });
    return cleaned;
  }

  function sanitizePlanCardSettings(settings) {
    const defaults = createPlanCardSettings();
    const next = { ...defaults, ...(settings || {}) };
    const themes = new Set(["clean", "ticket", "night"]);
    const densities = new Set(["comfortable", "compact"]);
    next.title = String(next.title || defaults.title).slice(0, 40);
    next.theme = themes.has(next.theme) ? next.theme : defaults.theme;
    next.accent = /^#[0-9a-f]{6}$/i.test(next.accent) ? next.accent : defaults.accent;
    next.density = densities.has(next.density) ? next.density : defaults.density;
    next.showNotes = Boolean(next.showNotes);
    return next;
  }

  function hasTripContent(candidate) {
    const hasFavorites = Boolean(candidate.favorites?.length);
    const hasNotes = Boolean(Object.keys(candidate.notes || {}).length);
    const hasSchedule = (candidate.days || []).some((day) => slotOrder.some((slot) => Boolean(day.slots?.[slot]?.length)));
    return hasFavorites || hasNotes || hasSchedule;
  }

  function saveAndRender(message) {
    saveState();
    render();
    if (message) status.textContent = message;
  }

  function render() {
    renderTargetSelect();
    renderDayTabs();
    renderSchedule();
    renderFavorites();
    renderRouteWarning();
    renderTransportHints();
    renderViewButtons();
    renderCloudState();
    applyMapFilter();
  }

  function renderCloudState() {
    const configured = isCloudConfigured();
    cloudSaveButton.disabled = !configured;
    cloudLoadButton.disabled = !configured;
    cloudShareCode.textContent = state.cloud?.shareCode || "아직 없음";

    if (cloudNotice) {
      cloudState.textContent = cloudNotice.state;
      cloudSummary.textContent = cloudNotice.message;
    } else if (!configured) {
      cloudState.textContent = "미설정";
      cloudSummary.textContent = "Supabase 설정이 없어서 로컬 저장만 사용합니다.";
    } else if (!state.cloud?.shareCode) {
      cloudState.textContent = "로컬";
      cloudSummary.textContent = "저장을 누르면 공유 코드가 만들어집니다.";
    } else {
      cloudState.textContent = "저장됨";
      cloudSummary.textContent = "이 공유 코드는 저장하거나 불러온 뒤에만 표시됩니다.";
    }
  }

  function renderTargetSelect() {
    targetDaySelect.innerHTML = "";
    state.days.forEach((_, index) => {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = `${index + 1}${t("day.suffix")}`;
      option.selected = index === state.activeDay;
      targetDaySelect.appendChild(option);
    });
  }

  function renderDayTabs() {
    dayTabs.innerHTML = "";
    state.days.forEach((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `day-tab${index === state.activeDay ? " is-active" : ""}`;
      button.dataset.dayIndex = index;
      button.textContent = `${index + 1}${t("day.suffix")}`;
      dayTabs.appendChild(button);
    });
  }

  function renderSchedule() {
    const day = state.days[state.activeDay] || state.days[0];
    scheduleList.innerHTML = "";

    slotOrder.forEach((slot) => {
      const section = document.createElement("section");
      section.className = "time-slot";

      const ids = day.slots[slot] || [];
      section.innerHTML = `<div class="slot-header"><span>${slotLabels[slot]}</span><span class="slot-count">${ids.length}</span></div>`;

      const list = document.createElement("div");
      list.className = "slot-items";
      if (!ids.length) {
        const empty = document.createElement("div");
        empty.className = "empty-slot";
        empty.textContent = "아직 장소가 없습니다.";
        list.appendChild(empty);
      } else {
        ids.forEach((id) => list.appendChild(createItem(attractionById.get(id), { scheduled: true, slot })));
      }

      section.appendChild(list);
      scheduleList.appendChild(section);
    });
  }

  function renderFavorites() {
    const scheduledIds = new Set(state.days.flatMap(flattenDay));
    const visibleFavorites = state.favorites.filter((id) => !scheduledIds.has(id));

    favoriteCount.textContent = visibleFavorites.length;
    favoriteList.innerHTML = "";

    if (!visibleFavorites.length) {
      const empty = document.createElement("div");
      empty.className = "empty-list";
      empty.textContent = state.favorites.length ? "일정에 넣은 장소는 위 일정 목록에서 관리합니다." : "장소를 찜하면 여기에 메모칸이 같이 생깁니다.";
      favoriteList.appendChild(empty);
      return;
    }

    visibleFavorites.forEach((id) => {
      favoriteList.appendChild(createItem(attractionById.get(id), { favorite: true }));
    });
  }

  function createItem(attraction, options) {
    const item = document.createElement("article");
    item.className = options.scheduled ? "plan-item" : "favorite-item";
    const note = state.notes?.[attraction.id] || "";
    item.innerHTML = `
      <div class="item-main">
        <div class="item-title">${escapeHtml(attraction.nameKo)}</div>
        <div class="item-meta">${escapeHtml(categoryLabel(attraction.category))} · ${escapeHtml(attraction.area)}</div>
        <input class="item-note" type="text" maxlength="120" data-note-attraction="${escapeHtml(attraction.id)}" value="${escapeHtml(note)}" placeholder="${escapeHtml(t("item.memo"))}" />
      </div>
      <div class="item-actions">
        <button class="mini-command" type="button" data-focus-attraction="${escapeHtml(attraction.id)}" title="${escapeHtml(t("item.focus"))}">⌖</button>
        ${options.favorite ? `<button class="mini-command" type="button" data-add-favorite="${escapeHtml(attraction.id)}" title="${escapeHtml(t("item.add"))}">＋</button><button class="mini-command" type="button" data-remove-favorite="${escapeHtml(attraction.id)}" title="${escapeHtml(t("item.removeFavorite"))}">×</button>` : ""}
        ${options.scheduled ? `<button class="mini-command" type="button" data-remove-plan="${escapeHtml(options.slot)}:${escapeHtml(attraction.id)}" title="${escapeHtml(t("item.removePlan"))}">×</button>` : ""}
      </div>
    `;
    return item;
  }

  function renderRouteWarning() {
    const day = state.days[state.activeDay];
    const items = flattenDay(day).map((id) => attractionById.get(id)).filter(Boolean);
    const warnings = [];

    for (let index = 1; index < items.length; index += 1) {
      const previous = items[index - 1];
      const current = items[index];
      const distance = distanceKm(previous.center, current.center);
      if (distance > 180) warnings.push(`${previous.nameKo} → ${current.nameKo}: 약 ${Math.round(distance)}km`);
    }

    if (!warnings.length) {
      routeWarning.hidden = true;
      routeWarning.textContent = "";
      return;
    }

    routeWarning.hidden = false;
    routeWarning.textContent = `동선이 너무 깁니다. ${warnings.slice(0, 2).join(" / ")}`;
  }

  function renderTransportHints() {
    const day = state.days[state.activeDay];
    const items = flattenDay(day).map((id) => attractionById.get(id)).filter(Boolean);
    const hasAnySchedule = state.days.some((planDay) => flattenDay(planDay).length);
    routeHints.innerHTML = "";

    if (!hasAnySchedule) {
      routeHints.hidden = true;
      return;
    }

    routeHints.hidden = false;
    const totalKm = routeDistance(items);
    const header = document.createElement("div");
    header.className = "route-hints-header";
    header.innerHTML = `
      <div>
        <strong>이동 체크</strong>
        <span>${items.length > 1 ? `총 약 ${formatDistance(totalKm)} · ${items.length - 1}번 이동` : "현재 일차에 장소를 넣으면 이동 구간이 보입니다."}</span>
      </div>
      <div class="route-hint-actions">
        <button class="route-action" type="button" data-optimize-route ${items.length < 3 ? "disabled" : ""}>동선정렬</button>
        <button class="route-action" type="button" data-open-plan-card-settings>카드설정</button>
        <button class="route-action" type="button" data-download-plan>플랜카드</button>
      </div>
    `;

    const list = document.createElement("div");
    list.className = "route-hint-list";

    if (items.length < 2) {
      const empty = document.createElement("div");
      empty.className = "route-hint-empty";
      empty.textContent = "플랜카드는 전체 일정을 내려받고, 이동 안내는 현재 일차에 장소 2개 이상일 때 표시됩니다.";
      list.appendChild(empty);
      routeHints.append(header, list);
      return;
    }

    for (let index = 1; index < items.length; index += 1) {
      const from = items[index - 1];
      const to = items[index];
      const km = distanceKm(from.center, to.center);
      const plan = transportPlan(km);
      const row = document.createElement("article");
      row.className = "route-hint";
      row.innerHTML = `
        <div class="route-hint-main">
          <div class="route-hint-title">${escapeHtml(from.nameKo)} → ${escapeHtml(to.nameKo)}</div>
          <div class="route-hint-meta">${plan.mode} · ${formatDistance(km)} · 약 ${plan.minutes}분</div>
        </div>
        <a class="route-link" href="${escapeHtml(directionsUrl(from, to))}" target="_blank" rel="noopener noreferrer" title="구글맵 경로">경로</a>
      `;
      list.appendChild(row);
    }

    routeHints.append(header, list);
  }

  function renderViewButtons() {
    showAllButton.classList.toggle("is-active", viewMode === "all");
    showFavoritesButton.classList.toggle("is-active", viewMode === "favorites");
    showScheduleButton.classList.toggle("is-active", viewMode === "schedule");
  }

  function applyMapFilter() {
    let visibleIds = null;
    if (viewMode === "favorites") visibleIds = new Set(state.favorites);
    if (viewMode === "schedule") visibleIds = new Set(state.days.flatMap(flattenDay));
    if (selectedTravelRegion !== "all") {
      const region = travelRegions.find((item) => item.id === selectedTravelRegion);
      const regionIds = new Set(attractions.filter((item) => isAttractionInRegion(item, region)).map((item) => item.id));
      visibleIds = visibleIds ? new Set([...visibleIds].filter((id) => regionIds.has(id))) : regionIds;
    }

    if (mapApi.setAttractionFilter) mapApi.setAttractionFilter(activeCategories, visibleIds);
    else mapApi.setAttractionCategories(activeCategories);
  }

  function toggleFavorite(id) {
    if (!attractionById.has(id)) return;
    if (state.favorites.includes(id)) removeFavorite(id);
    else {
      state.favorites.push(id);
      saveAndRender(`${attractionById.get(id).nameKo}을(를) 찜했습니다.`);
    }
  }

  function removeFavorite(id) {
    state.favorites = state.favorites.filter((item) => item !== id);
    saveAndRender("찜 목록에서 제거했습니다.");
  }

  function addToSchedule(id) {
    const attraction = attractionById.get(id);
    if (!attraction) return;
    const dayIndex = Number(targetDaySelect.value || state.activeDay);
    const slot = targetSlotSelect.value || "afternoon";
    const day = state.days[dayIndex];
    if (!day.slots[slot].includes(id)) day.slots[slot].push(id);
    state.activeDay = dayIndex;
    saveAndRender(`${attraction.nameKo}을(를) ${dayIndex + 1}일차 ${slotLabels[slot]}에 추가했습니다.`);
  }

  function removeFromSchedule(value) {
    const [slot, id] = value.split(":");
    const day = state.days[state.activeDay];
    day.slots[slot] = (day.slots[slot] || []).filter((item) => item !== id);
    saveAndRender("일정에서 제거했습니다.");
  }

  function focusAttraction(id) {
    const attraction = attractionById.get(id);
    if (!attraction) return;
    mapApi.flyTo({ ...attraction, zoom: 12 });
    status.textContent = `${attraction.nameKo} 위치로 이동했습니다.`;
  }

  function addAiSuggestion() {
    const region = aiRegionPicker.dataset.value || "";
    const pace = aiPaceSelect.value;
    const limit = pace === "dense" ? 5 : pace === "relaxed" ? 3 : 4;
    const preferred = new Set(["landmark", "culture", "nature", "sight", "food", "cafe", "shopping"]);
    const sourceIds = state.favorites.length ? state.favorites : attractions.map((item) => item.id);

    const candidates = sourceIds
      .map((id) => attractionById.get(id))
      .filter(Boolean)
      .filter((item) => !region || item.area.includes(region) || region.includes(item.area))
      .sort((a, b) => scoreAttraction(b, preferred) - scoreAttraction(a, preferred));

    const picked = compactRoute(candidates).slice(0, limit);
    if (!picked.length) {
      aiSummary.textContent = "조건에 맞는 장소가 부족합니다. 지역 전체로 다시 추천해보세요.";
      return;
    }

    const day = state.days[state.activeDay];
    const targetSlots = pace === "relaxed" ? ["morning", "afternoon", "evening"] : ["morning", "lunch", "afternoon", "evening", "night"];
    picked.forEach((item, index) => {
      const slot = targetSlots[index] || "afternoon";
      if (!day.slots[slot].includes(item.id)) day.slots[slot].push(item.id);
    });

    aiSummary.textContent = `${picked.map((item) => item.nameKo).join(" → ")} 순서로 ${state.activeDay + 1}일차 초안을 넣었습니다.`;
    saveAndRender("AI 추천 초안을 일정에 넣었습니다.");
  }

  async function saveCloudTrip() {
    if (!isCloudConfigured()) {
      status.textContent = "Supabase 설정이 아직 없습니다.";
      return;
    }

    cloudNotice = null;
    ensureCloudIdentity();
    saveState();
    renderCloudState();

    cloudSaveButton.disabled = true;
    cloudState.textContent = "저장 중";
    cloudSummary.textContent = "Supabase에 일정을 저장하고 있습니다.";

    try {
      const result = await callSupabaseRpc("save_trip_snapshot", {
        p_share_code: state.cloud.shareCode,
        p_edit_token: state.cloud.editToken,
        p_title: "Whole Japan Trip",
        p_payload: exportTripPayload()
      });
      const saved = Array.isArray(result) ? result[0] : result;
      cloudNotice = { state: "저장됨", message: `${state.cloud.shareCode} 코드로 저장했습니다.` };
      if (saved?.updated_at) status.textContent = "클라우드 저장이 완료됐습니다.";
    } catch (error) {
      cloudNotice = { state: "실패", message: `저장 실패: ${formatCloudError(error)}` };
      status.textContent = "클라우드 저장에 실패했습니다.";
    } finally {
      cloudSaveButton.disabled = false;
      saveAndRender();
    }
  }

  async function loadCloudTrip() {
    if (!isCloudConfigured()) {
      status.textContent = "Supabase 설정이 아직 없습니다.";
      return;
    }

    const currentCode = state.cloud?.shareCode || "";
    const shareCode = prompt("불러올 공유 코드를 입력하세요.", currentCode);
    if (!shareCode) return;

    cloudNotice = null;
    cloudLoadButton.disabled = true;
    cloudState.textContent = "불러오는 중";
    cloudSummary.textContent = "Supabase에서 일정을 불러오고 있습니다.";

    try {
      const result = await callSupabaseRpc("load_trip_snapshot", { p_share_code: shareCode.trim() });
      const snapshot = Array.isArray(result) ? result[0] : result;
      if (!snapshot?.payload) {
        cloudNotice = { state: "없음", message: "해당 공유 코드의 일정이 없습니다. 먼저 저장이 성공했는지 확인해 주세요." };
        renderCloudState();
        return;
      }

      importTripPayload(snapshot.payload, shareCode.trim());
      cloudNotice = { state: "불러옴", message: `${shareCode.trim()} 코드를 불러왔습니다.` };
      saveAndRender("클라우드 일정을 불러왔습니다.");
    } catch (error) {
      cloudNotice = { state: "실패", message: `불러오기 실패: ${formatCloudError(error)}` };
      status.textContent = "클라우드 불러오기에 실패했습니다.";
    } finally {
      cloudLoadButton.disabled = false;
      renderCloudState();
    }
  }

  function isCloudConfigured() {
    return Boolean(supabaseConfig.enabled && supabaseConfig.url && supabaseConfig.publishableKey);
  }

  function ensureCloudIdentity() {
    state.cloud = { ...createCloudState(), ...(state.cloud || {}) };
    if (!state.cloud.shareCode) state.cloud.shareCode = makeToken("trip", 10);
    if (!state.cloud.editToken) state.cloud.editToken = makeToken("edit", 28);
  }

  function exportTripPayload() {
    return {
      version: 1,
      activeDay: state.activeDay,
      favorites: state.favorites,
      days: state.days,
      notes: state.notes || {},
      planCard: sanitizePlanCardSettings(state.planCard),
      savedAt: new Date().toISOString()
    };
  }

  function importTripPayload(payload, shareCode) {
    const imported = {
      ...defaultState(),
      activeDay: Number(payload.activeDay || 0),
      favorites: Array.isArray(payload.favorites) ? payload.favorites.filter((id) => attractionById.has(id)) : [],
      days: Array.isArray(payload.days) && payload.days.length ? payload.days : [createDay()],
      notes: sanitizeNotes(payload.notes),
      planCard: sanitizePlanCardSettings(payload.planCard),
      cloud: { ...createCloudState(), ...(state.cloud || {}), shareCode }
    };
    imported.days.forEach((day) => {
      day.slots = { ...createDay().slots, ...(day.slots || {}) };
      slotOrder.forEach((slot) => {
        day.slots[slot] = (day.slots[slot] || []).filter((id) => attractionById.has(id));
      });
    });
    imported.activeDay = Math.min(imported.activeDay, imported.days.length - 1);
    state = imported;
  }

  async function callSupabaseRpc(name, payload) {
    const response = await fetch(`${supabaseConfig.url}/rest/v1/rpc/${name}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": supabaseConfig.publishableKey,
        "Authorization": `Bearer ${supabaseConfig.publishableKey}`
      },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  }

  function formatCloudError(error) {
    const text = String(error?.message || error || "알 수 없는 오류");
    if (text.includes("digest")) return "Supabase SQL을 최신 파일로 다시 실행해야 합니다.";
    if (text.includes("ambiguous")) return "Supabase SQL을 최신 파일로 다시 실행해야 합니다.";
    if (text.includes("Could not find the function")) return "SQL 함수가 아직 적용되지 않았습니다.";
    if (text.includes("Failed to fetch")) return "브라우저가 Supabase에 연결하지 못했습니다.";
    if (text.includes("edit token")) return "이 공유 코드는 이 브라우저에서 덮어쓸 권한이 없습니다.";
    return text.slice(0, 160);
  }

  function makeToken(prefix, size) {
    const alphabet = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const values = new Uint8Array(size);
    crypto.getRandomValues(values);
    const body = Array.from(values, (value) => alphabet[value % alphabet.length]).join("");
    return `${prefix}_${body}`;
  }

  async function loadOpenInfo(id, trigger) {
    const attraction = attractionById.get(id);
    if (!attraction) return;

    const card = trigger.closest(".popup-card");
    const panel = card.querySelector(".wiki-panel");
    const photo = card.querySelector(".popup-photo");
    const originalText = trigger.textContent;

    trigger.disabled = true;
    trigger.textContent = "가져오는 중...";
    panel.hidden = false;
    panel.textContent = "Wikipedia/Wikimedia 공개 정보를 찾고 있습니다.";

    try {
      const info = await fetchWikiInfo(attraction);
      if (!info) {
        panel.textContent = "맞는 공개 정보를 찾지 못했습니다. Google Maps 링크로 확인해 주세요.";
        return;
      }

      if (info.thumbnail) {
        photo.style.backgroundImage = `linear-gradient(145deg, rgba(28, 39, 36, 0.08), rgba(28, 39, 36, 0.68)), url("${info.thumbnail}")`;
        photo.textContent = "";
      }

      panel.innerHTML = `
        <div>${escapeHtml(info.extract || "공개 설명을 찾았습니다.")}</div>
        <a class="wiki-source" href="${escapeHtml(info.url)}" target="_blank" rel="noopener noreferrer">출처: Wikipedia/Wikimedia</a>
      `;
    } catch (error) {
      panel.textContent = "공개 정보를 불러오지 못했습니다. 인터넷 연결이나 위키미디어 응답 상태를 확인해 주세요.";
    } finally {
      trigger.disabled = false;
      trigger.textContent = originalText;
    }
  }

  async function fetchWikiInfo(attraction) {
    const queries = [
      { lang: "ja", value: attraction.nameJa },
      { lang: "ko", value: attraction.nameKo },
      { lang: "ja", value: `${attraction.nameJa} ${attraction.area}` }
    ];

    for (const query of queries) {
      const result = await fetchWikiQuery(query.lang, query.value);
      if (result) return result;
    }

    return null;
  }

  async function fetchWikiQuery(lang, query) {
    const params = new URLSearchParams({
      action: "query",
      generator: "search",
      gsrsearch: query,
      gsrlimit: "1",
      prop: "pageimages|extracts|info",
      piprop: "thumbnail|name",
      pithumbsize: "520",
      exintro: "1",
      explaintext: "1",
      exsentences: "2",
      inprop: "url",
      format: "json",
      origin: "*"
    });
    const response = await fetch(`https://${lang}.wikipedia.org/w/api.php?${params.toString()}`);
    if (!response.ok) return null;

    const data = await response.json();
    const pages = Object.values(data.query?.pages || {});
    const page = pages[0];
    if (!page) return null;

    return {
      title: page.title,
      extract: page.extract,
      thumbnail: page.thumbnail?.source,
      url: page.fullurl || `https://${lang}.wikipedia.org/?curid=${page.pageid}`
    };
  }

  function scoreAttraction(item, preferred) {
    let score = preferred.has(item.category) ? 5 : 2;
    if (item.category === "landmark") score += 2;
    if (item.category === "food" || item.category === "cafe") score += 1;
    if (state.favorites.includes(item.id)) score += 4;
    return score;
  }

  function compactRoute(items) {
    if (items.length < 3) return items;
    const start = items[0];
    const rest = items.slice(1);
    rest.sort((a, b) => distanceKm(start.center, a.center) - distanceKm(start.center, b.center));
    return [start, ...rest];
  }

  function flattenDay(day) {
    return slotOrder.flatMap((slot) => day.slots[slot] || []);
  }

  function flattenDayDetails(day) {
    return slotOrder.flatMap((slot) => (day.slots[slot] || []).map((id) => ({ slot, id, attraction: attractionById.get(id) }))).filter((item) => item.attraction);
  }

  function routeDistance(items) {
    return items.slice(1).reduce((sum, item, index) => sum + distanceKm(items[index].center, item.center), 0);
  }

  function optimizeActiveDayRoute() {
    const day = state.days[state.activeDay];
    const details = flattenDayDetails(day);
    if (details.length < 3) {
      status.textContent = "동선 정렬은 장소가 3개 이상일 때 쓰기 좋습니다.";
      return;
    }

    const slotCounts = slotOrder.map((slot) => (day.slots[slot] || []).length);
    const optimized = nearestRoute(details.map((item) => item.attraction)).map((item) => item.id);
    let cursor = 0;
    slotOrder.forEach((slot, index) => {
      const count = slotCounts[index];
      day.slots[slot] = optimized.slice(cursor, cursor + count);
      cursor += count;
    });

    saveAndRender("현재 일차 동선을 가까운 순서로 정렬했습니다.");
  }

  function nearestRoute(items) {
    const route = [items[0]];
    const rest = items.slice(1);
    while (rest.length) {
      const current = route[route.length - 1];
      let nextIndex = 0;
      let nextDistance = distanceKm(current.center, rest[0].center);
      for (let index = 1; index < rest.length; index += 1) {
        const distance = distanceKm(current.center, rest[index].center);
        if (distance < nextDistance) {
          nextDistance = distance;
          nextIndex = index;
        }
      }
      route.push(rest.splice(nextIndex, 1)[0]);
    }
    return route;
  }

  function downloadPlanCard() {
    const hasSchedule = state.days.some((day) => flattenDay(day).length);
    if (!hasSchedule) {
      status.textContent = "다운로드할 일정이 아직 없습니다.";
      return;
    }

    const html = buildPlanCardHtml();
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `japan-trip-plan-${new Date().toISOString().slice(0, 10)}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    status.textContent = "플랜카드를 다운로드했습니다.";
  }

  function openPlanCardSettings() {
    const settings = sanitizePlanCardSettings(state.planCard);
    planCardTitleInput.value = settings.title;
    planCardThemeSelect.value = settings.theme;
    planCardAccentInput.value = settings.accent;
    planCardDensitySelect.value = settings.density;
    planCardShowNotes.checked = settings.showNotes;
    planCardModal.hidden = false;
  }

  function savePlanCardSettings() {
    state.planCard = sanitizePlanCardSettings({
      title: planCardTitleInput.value,
      theme: planCardThemeSelect.value,
      accent: planCardAccentInput.value,
      density: planCardDensitySelect.value,
      showNotes: planCardShowNotes.checked
    });
    saveState();
  }

  function buildPlanCardHtml() {
    const settings = sanitizePlanCardSettings(state.planCard);
    const theme = planCardTheme(settings);
    const compact = settings.density === "compact";
    const generatedAt = new Date().toLocaleString("ko-KR");
    const dayCards = state.days.map((day, dayIndex) => buildDayPlanHtml(day, dayIndex)).join("");
    return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(settings.title)}</title>
  <style>
    :root { --accent: ${escapeHtml(settings.accent)}; --bg: ${theme.bg}; --paper: ${theme.paper}; --card: ${theme.card}; --card-ink: ${theme.cardInk}; --card-muted: ${theme.cardMuted}; --ink: ${theme.ink}; --muted: ${theme.muted}; --line: ${theme.line}; --hero: ${theme.hero}; --hero-ink: ${theme.heroInk}; --soft: ${theme.soft}; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--ink); font-family: Arial, "Noto Sans KR", sans-serif; }
    main { max-width: 920px; margin: 0 auto; padding: ${compact ? "18px" : "28px 18px"}; }
    .hero { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: ${compact ? "12px" : "18px"}; border-radius: 16px; padding: ${compact ? "16px" : "22px"}; color: var(--hero-ink); background: var(--hero); }
    h1 { margin: 0 0 6px; font-size: ${compact ? "24px" : "30px"}; letter-spacing: 0; }
    .meta { margin: 0; opacity: .82; font-size: 13px; }
    .print-button { border: 0; border-radius: 9px; padding: 11px 14px; color: #08201c; background: var(--accent); font-weight: 800; cursor: pointer; }
    .day { break-inside: avoid; margin: ${compact ? "10px 0" : "14px 0"}; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; background: var(--paper); box-shadow: 0 10px 24px rgba(24, 35, 31, .08); }
    .day h2 { margin: 0; padding: ${compact ? "11px 14px" : "14px 16px"}; border-bottom: 3px solid var(--accent); background: var(--soft); color: var(--ink); font-size: 18px; }
    .slot { padding: ${compact ? "10px 14px" : "14px 16px"}; border-top: 1px solid var(--line); }
    .slot:first-of-type { border-top: 0; }
    .slot h3 { margin: 0 0 8px; color: var(--accent); font-size: 14px; }
    .place { margin: ${compact ? "6px 0" : "8px 0"}; padding: ${compact ? "8px 10px" : "10px 12px"}; border: 1px solid var(--line); border-radius: 10px; color: var(--card-ink); background: var(--card); }
    .place strong { display: block; font-size: 15px; }
    .place span { display: block; margin-top: 4px; color: var(--card-muted); font-size: 13px; line-height: 1.45; }
    .move { display: block; margin-top: 4px; color: var(--muted); font-size: 13px; line-height: 1.45; }
    .move { padding: ${compact ? "7px 10px" : "8px 12px"}; border-left: 4px solid var(--accent); border-radius: 8px; background: var(--soft); }
    .empty { padding: 16px; color: var(--muted); }
    @media print {
      body { background: #fff; }
      main { max-width: none; padding: 0; }
      .print-button { display: none; }
      .hero, .day { box-shadow: none; }
      .day { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <main>
    <header class="hero">
      <div>
        <h1>${escapeHtml(settings.title)}</h1>
        <p class="meta">생성 시간: ${escapeHtml(generatedAt)}</p>
      </div>
      <button class="print-button" type="button" onclick="window.print()">인쇄</button>
    </header>
    ${dayCards}
  </main>
</body>
</html>`;
  }

  function planCardTheme(settings) {
    const themes = {
      clean: {
        bg: "#d5ddda",
        paper: "#f4f7f5",
        card: "#ffffff",
        cardInk: "#18231f",
        cardMuted: "#56635f",
        ink: "#18231f",
        muted: "#56635f",
        line: "#c7d2ce",
        hero: "#27302d",
        heroInk: "#f3f7f5",
        soft: "#e8f2ef"
      },
      ticket: {
        bg: "#e4d8c6",
        paper: "#fff8eb",
        card: "#ffffff",
        cardInk: "#2b241b",
        cardMuted: "#6f6150",
        ink: "#2b241b",
        muted: "#6f6150",
        line: "#dac9ae",
        hero: "#3a3024",
        heroInk: "#fff8eb",
        soft: "#f2e2c5"
      },
      night: {
        bg: "#101816",
        paper: "#202b27",
        card: "#f7fbf8",
        cardInk: "#18231f",
        cardMuted: "#56635f",
        ink: "#edf6f2",
        muted: "#b9c7c1",
        line: "#43504b",
        hero: "#0f1513",
        heroInk: "#edf6f2",
        soft: "#2c3934"
      }
    };
    return themes[settings.theme] || themes.clean;
  }

  function buildDayPlanHtml(day, dayIndex) {
    const hasItems = flattenDay(day).length;
    if (!hasItems) return `<section class="day"><h2>${dayIndex + 1}일차</h2><p class="empty">아직 일정이 없습니다.</p></section>`;
    let previous = null;
    const slots = slotOrder.map((slot) => {
      const result = buildSlotPlanHtml(day, slot, previous);
      previous = result.last || previous;
      return result.html;
    }).join("");
    return `<section class="day"><h2>${dayIndex + 1}일차</h2>${slots}</section>`;
  }

  function buildSlotPlanHtml(day, slot, previousAttraction) {
    const ids = day.slots[slot] || [];
    if (!ids.length) return { html: "", last: previousAttraction };
    let last = previousAttraction;
    const parts = ids.map((id) => {
      const item = attractionById.get(id);
      if (!item) return "";
      const move = last ? buildMoveLine(last, item) : "";
      const showNotes = sanitizePlanCardSettings(state.planCard).showNotes;
      const note = showNotes && state.notes?.[id] ? `<span>메모: ${escapeHtml(state.notes[id])}</span>` : "";
      last = item;
      return `${move}<div class="place"><strong>${escapeHtml(item.nameKo)}</strong><span>${escapeHtml(categoryLabel(item.category))} · ${escapeHtml(item.area)}</span>${note}</div>`;
    }).join("");
    return { html: `<section class="slot"><h3>${escapeHtml(slotLabels[slot])}</h3>${parts}</section>`, last };
  }

  function buildMoveLine(from, to) {
    const km = distanceKm(from.center, to.center);
    const plan = transportPlan(km);
    return `<div class="move">${escapeHtml(from.nameKo)}에서 ${escapeHtml(plan.cardText)} · 약 ${escapeHtml(formatDistance(km))}, ${plan.minutes}분 → ${escapeHtml(to.nameKo)} 도착</div>`;
  }

  function normalize(value) {
    return value.trim().toLowerCase().replace(/\s+/g, " ");
  }

  function findPlace(query) {
    const normalized = normalize(query);
    if (!normalized) return null;

    return places.find((place) => {
      const candidates = [place.nameKo, place.nameJa, ...place.aliases].map(normalize);
      return candidates.some((candidate) => candidate.includes(normalized) || normalized.includes(candidate));
    });
  }

  function findAttraction(query) {
    const normalized = normalize(query);
    if (!normalized) return null;

    return attractions.find((attraction) => {
      const candidates = [attraction.nameKo, attraction.nameJa, attraction.area, categoryLabel(attraction.category)].map(normalize);
      return candidates.some((candidate) => candidate.includes(normalized) || normalized.includes(candidate));
    });
  }

  function runSearch() {
    const attraction = findAttraction(input.value);
    const place = attraction || findPlace(input.value);

    if (!place) {
      status.textContent = "검색 결과가 없습니다. 도쿄, 오사카, 교토나 도쿄타워처럼 입력해 주세요.";
      return;
    }

    mapApi.flyTo(place);
    if (attraction) {
      status.textContent = `${attraction.nameKo} (${categoryLabel(attraction.category)}) 위치로 이동했습니다.`;
    } else if (place.nameKo === "일본") {
      mapApi.removeLayer();
      status.textContent = `${place.nameKo} (${place.nameJa}) 지역으로 이동했습니다.`;
    } else {
      mapApi.addMarker(place);
      status.textContent = `${place.nameKo} (${place.nameJa}) 지역으로 이동했습니다.`;
    }
  }

  function categoryLabel(id) {
    return categories.find((category) => category.id === id)?.label || id;
  }

  function distanceKm(a, b) {
    const earthRadius = 6371;
    const dLat = toRad(b[1] - a[1]);
    const dLng = toRad(b[0] - a[0]);
    const lat1 = toRad(a[1]);
    const lat2 = toRad(b[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    return 2 * earthRadius * Math.asin(Math.sqrt(h));
  }

  function transportPlan(km) {
    if (km < 0.7) {
      return { mode: "도보", cardText: "도보 이동", minutes: Math.max(5, Math.round(km * 15)) };
    }
    if (km < 1.8) {
      return { mode: "도보·버스 선택", cardText: "컨디션에 따라 도보 또는 버스 이동", minutes: Math.round(10 + km * 8) };
    }
    if (km < 8) {
      return { mode: "버스·지하철", cardText: "가까운 역/정류장으로 이동 후 버스·지하철 탑승", minutes: Math.round(16 + km * 5) };
    }
    if (km < 80) {
      return { mode: "전철·JR", cardText: "역으로 이동 후 전철·JR 탑승", minutes: Math.round(24 + km * 1.8) };
    }
    if (km < 260) {
      return { mode: "특급·신칸센 검토", cardText: "주요 역으로 이동 후 특급·신칸센 탑승 검토", minutes: Math.round(50 + km * 0.8) };
    }
    return { mode: "다른 일차 추천", cardText: "장거리 이동이라 다른 일차로 분리 추천", minutes: Math.round(100 + km * 0.6) };
  }

  function formatDistance(km) {
    if (km < 1) return `${Math.round(km * 1000)}m`;
    if (km < 10) return `${km.toFixed(1)}km`;
    return `${Math.round(km)}km`;
  }

  function directionsUrl(from, to) {
    const origin = `${from.center[1]},${from.center[0]}`;
    const destination = `${to.center[1]},${to.center[0]}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=transit`;
  }

  function toRad(value) {
    return value * Math.PI / 180;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#039;"
    }[char]));
  }
})();
