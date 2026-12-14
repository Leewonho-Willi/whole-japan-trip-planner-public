window.googleTranslateElementInit = function () {
  if (!window.google || !window.google.translate) return;
  new window.google.translate.TranslateElement({
    pageLanguage: "ko",
    includedLanguages: "en,ja,zh-CN,zh-TW,th,es,fr,de,vi,id,ms,ru",
    layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
    autoDisplay: false
  }, "googleTranslateElement");
};
