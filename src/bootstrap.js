(function () {
  const scripts = [
    "./src/prefectures.js?v=6",
    "./src/map-style.js?v=6",
    "./src/app.js?v=27"
  ];
  const loading = document.getElementById("mapLoading");
  const status = document.getElementById("searchStatus");
  const t = (key) => window.TripI18n?.t(key) || key;

  function setStatus(key) {
    if (status) status.textContent = t(key);
  }

  function loadScript(src, optional) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.onload = resolve;
      script.onerror = () => {
        if (optional) resolve();
        else reject(new Error("Failed to load " + src));
      };
      document.body.appendChild(script);
    });
  }

  async function start() {
    setStatus("search.status.loading");
    try {
      await loadScript(scripts[0], true);
      if (!window.JapanPrefectures) {
        window.JapanPrefectures = { type: "FeatureCollection", features: [] };
        setStatus("search.status.mapFailed");
      }
      await loadScript(scripts[1], false);
      await loadScript(scripts[2], false);
      window.TripI18n?.apply(document);
      setStatus("search.status.mapReady");
    } catch (error) {
      console.error(error);
      window.JapanPrefectures = window.JapanPrefectures || { type: "FeatureCollection", features: [] };
      setStatus("search.status.mapFailed");
    } finally {
      if (loading) loading.hidden = true;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
