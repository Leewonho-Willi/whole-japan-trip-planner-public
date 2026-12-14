/* Google Translate assisted UI copy. No paid translation API is required. */
(function () {
  const storageKey = "whole-japan-trip-language";
  const languages = [
    { code: "ko", label: "한국어" },
    { code: "en", label: "English" },
    { code: "ja", label: "日本語" },
    { code: "zh-CN", label: "简体中文" },
    { code: "zh-TW", label: "繁體中文" },
    { code: "th", label: "ไทย" },
    { code: "es", label: "Español" },
    { code: "fr", label: "Français" }
  ];

  const ko = {
    "map.aria": "일본 지도",
    "search.label": "지역 검색",
    "search.placeholder": "도쿄, 오사카, 교토...",
    "search.button": "검색",
    "search.status.ready": "일본 중심 벡터 지도입니다.",
    "search.status.loading": "일본 지도 데이터를 준비하고 있습니다.",
    "search.status.mapReady": "일본 지도가 준비됐습니다.",
    "search.status.mapFailed": "지도 경계 데이터 일부를 불러오지 못했지만 기본 지도를 표시합니다.",
    "category.aria": "장소 카테고리",
    "region.open": "여행 지역 선택",
    "region.selected.all": "전국 보기",
    "region.dialog.kicker": "Area Focus",
    "region.dialog.title": "원하는 지역을 고르세요",
    "common.close": "닫기",
    "planner.aria": "여행 일정",
    "planner.kicker": "Trip Planner",
    "planner.title": "일정 만들기",
    "planner.addDay": "일차 추가",
    "planner.targetDay": "추가할 날짜",
    "planner.slot": "시간대",
    "slot.morning": "오전",
    "slot.lunch": "점심",
    "slot.afternoon": "오후",
    "slot.evening": "저녁",
    "slot.night": "밤",
    "day.suffix": "일차",
    "view.all": "전체",
    "view.favorites": "찜만",
    "view.schedule": "일정만",
    "section.favorites": "찜한 장소",
    "section.ai": "AI 추천 초안",
    "section.cloud": "클라우드 저장",
    "ai.regionAll": "지역 전체",
    "ai.pace.balanced": "균형",
    "ai.pace.dense": "촘촘히",
    "ai.pace.relaxed": "느긋하게",
    "ai.suggest": "추천 넣기",
    "ai.summary.default": "찜한 장소나 선택 지역을 기준으로 하루 초안을 만듭니다.",
    "cloud.state.idle": "대기",
    "cloud.save": "저장",
    "cloud.load": "불러오기",
    "cloud.shareCode": "공유 코드",
    "cloud.none": "아직 없음",
    "cloud.summary.default": "Supabase 테이블을 만든 뒤 사용할 수 있습니다.",
    "planner.clear": "일정 초기화",
    "route.aria": "교통 이동 체크",
    "plan.kicker": "Plan Card",
    "plan.title": "플랜카드 설정",
    "plan.field.title": "제목",
    "plan.field.theme": "테마",
    "plan.theme.clean": "깔끔한 여행표",
    "plan.theme.ticket": "티켓 감성",
    "plan.theme.night": "야간 지도",
    "plan.field.accent": "포인트 색",
    "plan.field.density": "밀도",
    "plan.density.comfortable": "보기 편하게",
    "plan.density.compact": "종이 절약",
    "plan.showNotes": "장소 메모 표시",
    "plan.save": "저장",
    "plan.download": "다운로드",
    "language.label": "언어",
    "language.note": "Google Translate로 화면의 문구를 번역합니다.",
    "loading.title": "지도 준비 중",
    "loading.body": "일본 도도부현 경계와 여행 데이터를 불러오고 있습니다.",
    "ui.collapse": "접기",
    "ui.expand": "펼치기",
    "item.memo": "메모",
    "item.focus": "지도 이동",
    "item.add": "일정 추가",
    "item.removeFavorite": "찜 해제",
    "item.removePlan": "일정 제거",
    "popup.close": "설명 닫기",
    "popup.rating": "Google Maps에서 최신 별점 확인",
    "popup.review": "리뷰와 사진은 구글맵에서 확인하세요.",
    "popup.maps": "Google Maps에서 사진·리뷰 보기",
    "popup.wiki": "무료 공개 사진·설명 가져오기",
    "popup.favorite": "찜하기",
    "popup.add": "일정에 추가"
  };

  const copy = {
    ko,
    en: {
      ...ko,
      "map.aria": "Japan map",
      "search.label": "Search area",
      "search.placeholder": "Tokyo, Osaka, Kyoto...",
      "search.button": "Search",
      "search.status.ready": "Japan-centered vector map.",
      "search.status.loading": "Preparing Japan map data.",
      "search.status.mapReady": "Japan map is ready.",
      "search.status.mapFailed": "Some boundary data failed to load, but the base map is available.",
      "category.aria": "Place categories",
      "region.open": "Choose travel area",
      "region.selected.all": "All Japan",
      "region.dialog.title": "Choose an area",
      "common.close": "Close",
      "planner.aria": "Trip itinerary",
      "planner.title": "Build itinerary",
      "planner.addDay": "Add day",
      "planner.targetDay": "Day to add",
      "planner.slot": "Time slot",
      "slot.morning": "Morning",
      "slot.lunch": "Lunch",
      "slot.afternoon": "Afternoon",
      "slot.evening": "Evening",
      "slot.night": "Night",
      "day.suffix": " Day",
      "view.all": "All",
      "view.favorites": "Saved",
      "view.schedule": "Plan",
      "section.favorites": "Saved places",
      "section.ai": "AI draft",
      "section.cloud": "Cloud save",
      "ai.regionAll": "All areas",
      "ai.pace.balanced": "Balanced",
      "ai.pace.dense": "Packed",
      "ai.pace.relaxed": "Relaxed",
      "ai.suggest": "Add suggestion",
      "ai.summary.default": "Creates a day draft from saved places or selected area.",
      "cloud.state.idle": "Idle",
      "cloud.save": "Save",
      "cloud.load": "Load",
      "cloud.shareCode": "Share code",
      "cloud.none": "None yet",
      "cloud.summary.default": "Available after creating the Supabase table.",
      "planner.clear": "Clear itinerary",
      "route.aria": "Transport check",
      "plan.title": "Plan card settings",
      "plan.field.title": "Title",
      "plan.field.theme": "Theme",
      "plan.theme.clean": "Clean schedule",
      "plan.theme.ticket": "Ticket style",
      "plan.theme.night": "Night map",
      "plan.field.accent": "Accent color",
      "plan.field.density": "Density",
      "plan.density.comfortable": "Comfortable",
      "plan.density.compact": "Save paper",
      "plan.showNotes": "Show place notes",
      "plan.save": "Save",
      "plan.download": "Download",
      "language.label": "Language",
      "language.note": "Translate visible page text with Google Translate.",
      "loading.title": "Preparing map",
      "loading.body": "Loading Japan prefecture boundaries and travel data.",
      "ui.collapse": "Collapse",
      "ui.expand": "Expand",
      "item.memo": "Memo",
      "item.focus": "Move map",
      "item.add": "Add to plan",
      "item.removeFavorite": "Unsave",
      "item.removePlan": "Remove",
      "popup.close": "Close details",
      "popup.rating": "Check the latest rating on Google Maps",
      "popup.review": "See reviews and photos on Google Maps.",
      "popup.maps": "View photos and reviews on Google Maps",
      "popup.wiki": "Load free public photo and description",
      "popup.favorite": "Save",
      "popup.add": "Add to itinerary"
    },
    ja: {
      ...ko,
      "search.label": "エリア検索",
      "search.placeholder": "東京、大阪、京都...",
      "search.button": "検索",
      "search.status.ready": "日本中心のベクター地図です。",
      "search.status.loading": "日本地図データを準備しています。",
      "search.status.mapReady": "日本地図の準備ができました。",
      "region.open": "旅行エリアを選択",
      "region.selected.all": "全国表示",
      "region.dialog.title": "エリアを選んでください",
      "common.close": "閉じる",
      "planner.title": "旅程を作成",
      "planner.addDay": "日程を追加",
      "planner.targetDay": "追加する日",
      "planner.slot": "時間帯",
      "slot.morning": "午前",
      "slot.lunch": "昼",
      "slot.afternoon": "午後",
      "slot.evening": "夕方",
      "slot.night": "夜",
      "day.suffix": "日目",
      "view.all": "すべて",
      "view.favorites": "保存のみ",
      "view.schedule": "予定のみ",
      "section.favorites": "保存した場所",
      "section.ai": "AIおすすめ案",
      "section.cloud": "クラウド保存",
      "ai.regionAll": "全エリア",
      "ai.pace.balanced": "バランス",
      "ai.pace.dense": "多め",
      "ai.pace.relaxed": "ゆったり",
      "ai.suggest": "おすすめ追加",
      "cloud.state.idle": "待機",
      "cloud.load": "読み込み",
      "cloud.shareCode": "共有コード",
      "cloud.none": "まだありません",
      "planner.clear": "旅程を初期化",
      "plan.title": "プランカード設定",
      "language.label": "言語",
      "loading.title": "地図を準備中",
      "loading.body": "日本の都道府県境界と旅行データを読み込んでいます。",
      "ui.collapse": "閉じる",
      "ui.expand": "開く",
      "item.memo": "メモ",
      "popup.favorite": "保存",
      "popup.add": "旅程に追加"
    },
    "zh-CN": {
      ...ko,
      "search.label": "地区搜索",
      "search.placeholder": "东京、大阪、京都...",
      "search.button": "搜索",
      "search.status.ready": "以日本为中心的矢量地图。",
      "search.status.loading": "正在准备日本地图数据。",
      "search.status.mapReady": "日本地图已准备好。",
      "region.open": "选择旅行地区",
      "region.selected.all": "查看全国",
      "region.dialog.title": "请选择地区",
      "common.close": "关闭",
      "planner.title": "制作行程",
      "planner.addDay": "添加天数",
      "planner.targetDay": "添加到日期",
      "planner.slot": "时间段",
      "slot.morning": "上午",
      "slot.lunch": "午餐",
      "slot.afternoon": "下午",
      "slot.evening": "晚上",
      "slot.night": "夜间",
      "day.suffix": "日",
      "view.all": "全部",
      "view.favorites": "仅收藏",
      "view.schedule": "仅行程",
      "section.favorites": "收藏地点",
      "section.ai": "AI推荐草案",
      "section.cloud": "云端保存",
      "ai.regionAll": "全部地区",
      "ai.pace.balanced": "均衡",
      "ai.pace.dense": "紧凑",
      "ai.pace.relaxed": "轻松",
      "ai.suggest": "加入推荐",
      "cloud.state.idle": "待机",
      "cloud.load": "读取",
      "cloud.shareCode": "分享代码",
      "cloud.none": "暂无",
      "planner.clear": "清空行程",
      "plan.title": "计划卡设置",
      "plan.download": "下载",
      "language.label": "语言",
      "loading.title": "正在准备地图",
      "loading.body": "正在加载日本都道府县边界和旅行数据。",
      "ui.collapse": "收起",
      "ui.expand": "展开",
      "item.memo": "备注",
      "popup.favorite": "收藏",
      "popup.add": "添加到行程"
    },
    "zh-TW": {
      ...ko,
      "search.label": "地區搜尋",
      "search.placeholder": "東京、大阪、京都...",
      "search.button": "搜尋",
      "search.status.ready": "以日本為中心的向量地圖。",
      "search.status.loading": "正在準備日本地圖資料。",
      "search.status.mapReady": "日本地圖已準備完成。",
      "region.open": "選擇旅行地區",
      "region.selected.all": "查看全國",
      "region.dialog.title": "請選擇地區",
      "planner.title": "建立行程",
      "slot.morning": "上午",
      "slot.lunch": "午餐",
      "slot.afternoon": "下午",
      "slot.evening": "傍晚",
      "slot.night": "夜晚",
      "day.suffix": "日",
      "view.all": "全部",
      "view.favorites": "僅收藏",
      "view.schedule": "僅行程",
      "section.favorites": "收藏地點",
      "section.ai": "AI 推薦草案",
      "section.cloud": "雲端儲存",
      "cloud.shareCode": "分享代碼",
      "cloud.none": "尚無",
      "planner.clear": "清除行程",
      "plan.title": "計畫卡設定",
      "language.label": "語言",
      "loading.title": "正在準備地圖",
      "loading.body": "正在載入日本都道府縣邊界與旅行資料。",
      "ui.collapse": "收合",
      "ui.expand": "展開",
      "item.memo": "備註",
      "popup.favorite": "收藏",
      "popup.add": "加入行程"
    },
    th: {
      ...ko,
      "search.label": "ค้นหาพื้นที่",
      "search.placeholder": "โตเกียว, โอซาก้า, เกียวโต...",
      "search.button": "ค้นหา",
      "planner.title": "สร้างแผนเที่ยว",
      "region.open": "เลือกพื้นที่เที่ยว",
      "view.all": "ทั้งหมด",
      "view.favorites": "บันทึก",
      "view.schedule": "แผน",
      "language.label": "ภาษา",
      "loading.title": "กำลังเตรียมแผนที่",
      "loading.body": "กำลังโหลดขอบเขตจังหวัดและข้อมูลท่องเที่ยวญี่ปุ่น",
      "slot.morning": "เช้า",
      "slot.lunch": "กลางวัน",
      "slot.afternoon": "บ่าย",
      "slot.evening": "เย็น",
      "slot.night": "กลางคืน",
      "day.suffix": " วัน",
      "popup.favorite": "บันทึก",
      "popup.add": "เพิ่มในแผน"
    },
    es: {
      ...ko,
      "search.label": "Buscar zona",
      "search.placeholder": "Tokio, Osaka, Kioto...",
      "search.button": "Buscar",
      "planner.title": "Crear itinerario",
      "region.open": "Elegir zona",
      "view.all": "Todo",
      "view.favorites": "Guardados",
      "view.schedule": "Plan",
      "language.label": "Idioma",
      "loading.title": "Preparando mapa",
      "loading.body": "Cargando límites de prefecturas y datos de viaje de Japón.",
      "slot.morning": "Mañana",
      "slot.lunch": "Almuerzo",
      "slot.afternoon": "Tarde",
      "slot.evening": "Noche",
      "slot.night": "Madrugada",
      "day.suffix": " día",
      "popup.favorite": "Guardar",
      "popup.add": "Añadir al itinerario"
    },
    fr: {
      ...ko,
      "search.label": "Rechercher une zone",
      "search.placeholder": "Tokyo, Osaka, Kyoto...",
      "search.button": "Rechercher",
      "planner.title": "Créer l’itinéraire",
      "region.open": "Choisir une région",
      "view.all": "Tout",
      "view.favorites": "Favoris",
      "view.schedule": "Programme",
      "language.label": "Langue",
      "loading.title": "Préparation de la carte",
      "loading.body": "Chargement des préfectures et des données de voyage du Japon.",
      "slot.morning": "Matin",
      "slot.lunch": "Déjeuner",
      "slot.afternoon": "Après-midi",
      "slot.evening": "Soir",
      "slot.night": "Nuit",
      "day.suffix": " jour",
      "popup.favorite": "Favori",
      "popup.add": "Ajouter à l’itinéraire"
    }
  };

  function normalizeLanguage(code) {
    if (!code) return "ko";
    if (copy[code]) return code;
    const lower = code.toLowerCase();
    if (lower.startsWith("ja")) return "ja";
    if (lower.startsWith("zh-tw") || lower.startsWith("zh-hk")) return "zh-TW";
    if (lower.startsWith("zh")) return "zh-CN";
    if (lower.startsWith("th")) return "th";
    if (lower.startsWith("es")) return "es";
    if (lower.startsWith("fr")) return "fr";
    if (lower.startsWith("en")) return "en";
    return "ko";
  }

  let currentLanguage = normalizeLanguage(localStorage.getItem(storageKey) || navigator.language);

  function t(key, params) {
    let value = copy[currentLanguage]?.[key] || copy.en[key] || copy.ko[key] || key;
    if (params) {
      Object.entries(params).forEach(([name, replacement]) => {
        value = value.replace(new RegExp("\\{" + name + "\\}", "g"), String(replacement));
      });
    }
    return value;
  }

  function apply(root) {
    const scope = root || document;
    document.documentElement.lang = currentLanguage;
    scope.querySelectorAll("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    scope.querySelectorAll("[data-i18n-placeholder]").forEach((node) => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    scope.querySelectorAll("[data-i18n-title]").forEach((node) => { node.title = t(node.dataset.i18nTitle); });
    scope.querySelectorAll("[data-i18n-aria-label]").forEach((node) => { node.setAttribute("aria-label", t(node.dataset.i18nAriaLabel)); });
  }

  function setLanguage(code) {
    const next = normalizeLanguage(code);
    if (next === currentLanguage) return;
    currentLanguage = next;
    localStorage.setItem(storageKey, currentLanguage);
    apply(document);
    window.dispatchEvent(new CustomEvent("trip-language-change", { detail: { language: currentLanguage } }));
  }

  function mountSelector() {
    const select = document.getElementById("languageSelect");
    if (!select) return;
    select.innerHTML = "";
    languages.forEach((language) => {
      const option = document.createElement("option");
      option.value = language.code;
      option.textContent = language.label;
      option.selected = language.code === currentLanguage;
      select.appendChild(option);
    });
    select.addEventListener("change", () => setLanguage(select.value));
  }

  window.TripI18n = { languages, get language() { return currentLanguage; }, t, apply, setLanguage };

  document.addEventListener("DOMContentLoaded", () => {
    mountSelector();
    apply(document);
  });
})();
