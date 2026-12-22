/* =====================================
   MY PLANNER — LANGUAGE MANAGER
   ===================================== */

const LANGUAGE_CONFIG = {
  fa: { code: "fa", name: "فارسی", direction: "rtl", font: "B Nazanin" },
  en: { code: "en", name: "English", direction: "ltr", font: "Inter" }
};

const DEFAULT_LANGUAGE = "fa";
let activeLanguage = DEFAULT_LANGUAGE;
let translations = {};

async function loadTranslations(language) {
  const supportedLanguage = LANGUAGE_CONFIG[language] ? language : DEFAULT_LANGUAGE;
  try {
    const response = await fetch(`./locales/${supportedLanguage}.json`, { cache: "no-cache" });
    if (!response.ok) throw new Error("Translation file could not be loaded.");
    return await response.json();
  } catch (error) {
    console.error("Language loading error:", error);
    if (supportedLanguage !== DEFAULT_LANGUAGE) return loadTranslations(DEFAULT_LANGUAGE);
    return {};
  }
}

async function initLanguage() {
  const savedLanguage = localStorage.getItem("planner-language");
  const language = LANGUAGE_CONFIG[savedLanguage] ? savedLanguage : DEFAULT_LANGUAGE;
  await setLanguage(language, false);
}

async function setLanguage(language, save = true) {
  if (!LANGUAGE_CONFIG[language]) language = DEFAULT_LANGUAGE;
  activeLanguage = language;
  translations = await loadTranslations(language);
  const config = LANGUAGE_CONFIG[language];
  document.documentElement.lang = config.code;
  document.documentElement.dir = config.direction;
  document.documentElement.dataset.language = config.code;
  let activeFont=config.font;
  if(language==="fa"){
    try{
      const saved=JSON.parse(localStorage.getItem("my-planner-data")||"{}");
      if(saved.settings?.fontFamily==="vazirmatn")activeFont="Vazirmatn";
      else if(saved.settings?.fontFamily==="bnazanin")activeFont="B Nazanin";
    }catch{}
  }
  document.documentElement.style.setProperty("--app-font", language==="en"?"Inter, sans-serif":`"${activeFont}", sans-serif`);
  if (save) localStorage.setItem("planner-language", language);
  document.dispatchEvent(new CustomEvent("planner:languagechange", {
    detail: { language, direction: config.direction }
  }));
  applyTranslations();
  return language;
}

function translate(key, fallback = "") {
  const parts = key.split(".");
  let value = translations;
  for (const part of parts) {
    if (value === null || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, part)) {
      return fallback || key;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : fallback || key;
}

function applyTranslations(root = document) {
  root.querySelectorAll("[data-i18n]").forEach(element => {
    element.textContent = translate(element.dataset.i18n);
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    element.placeholder = translate(element.dataset.i18nPlaceholder);
  });
  root.querySelectorAll("[data-i18n-title]").forEach(element => {
    element.title = translate(element.dataset.i18nTitle);
  });
  root.querySelectorAll("[data-i18n-aria-label]").forEach(element => {
    element.setAttribute("aria-label", translate(element.dataset.i18nAriaLabel));
  });
}

function getLanguage() { return activeLanguage; }
function getDirection() { return LANGUAGE_CONFIG[activeLanguage].direction; }
function getAvailableLanguages() { return Object.values(LANGUAGE_CONFIG); }

export {
  LANGUAGE_CONFIG, initLanguage, setLanguage, translate, applyTranslations,
  getLanguage, getDirection, getAvailableLanguages
};
