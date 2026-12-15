/* =====================================
   MY PLANNER — ROUTER
   ===================================== */

const ROUTES = [
  "home",
  "calendar",
  "tasks",
  "journal",
  "goals",
  "focus",
  "study",
  "finance",
  "statistics",
  "ai-planner",
  "reminders",
  "habit-garden",
  "mood",
  "bookshelf",
  "watchlist",
  "notes",
  "life-dashboard",
  "settings",
  "support",
  "archive",
  "trash"
];

const DEFAULT_LANGUAGE = "fa";
const SUPPORTED_LANGUAGES = ["fa", "en"];

let currentRoute = "home";
let currentLanguage = DEFAULT_LANGUAGE;

function getRouteFromLocation() {
  const hash = window.location.hash;

  if (hash.startsWith("#/")) {
    return hash.slice(2).split("/");
  }

  const parts = window.location.pathname
    .split("/")
    .filter(Boolean);

  // Support GitHub Pages project paths
  const projectIndex = parts.indexOf("planner");
  const routeParts = projectIndex >= 0
    ? parts.slice(projectIndex + 1)
    : parts;

  return routeParts;
}

/* Eitaa start_param is a navigation hint, never an authentication token. */
function getEitaaStartParam() {
  const sdkValue = window.Eitaa?.WebApp?.initDataUnsafe?.start_param;
  if (typeof sdkValue === "string" && sdkValue.trim()) {
    return sdkValue.trim();
  }

  try {
    const params = new URLSearchParams(window.location.search);
    return params.get("tgWebAppStartParam")?.trim() || "";
  } catch {
    return "";
  }
}

function resolveRoute() {
  const parts = getRouteFromLocation();

  let language = DEFAULT_LANGUAGE;
  let page = "home";

  if (SUPPORTED_LANGUAGES.includes(parts[0])) {
    language = parts[0];
    page = parts[1] || "home";
  } else if (ROUTES.includes(parts[0])) {
    page = parts[0];
  }

  if (!ROUTES.includes(page)) {
    return {
      language,
      page: "404",
      valid: false
    };
  }

  return {
    language,
    page,
    valid: true
  };
}

function buildRoute(language, page) {
  const safeLanguage = SUPPORTED_LANGUAGES.includes(language)
    ? language
    : DEFAULT_LANGUAGE;

  const safePage = ROUTES.includes(page)
    ? page
    : "home";

  return `#/${safeLanguage}/${safePage}`;
}

function navigateTo(page, options = {}) {
  const {
    language = currentLanguage,
    replace = false
  } = options;

  const route = buildRoute(language, page);

  if (replace) {
    history.replaceState(null, "", route);
  } else {
    history.pushState(null, "", route);
  }

  handleRouteChange();
}

function handleRouteChange() {
  const route = resolveRoute();

  currentLanguage = route.language;
  currentRoute = route.page;

  document.documentElement.lang = currentLanguage;
  document.documentElement.dir =
    currentLanguage === "fa" ? "rtl" : "ltr";

  document.documentElement.dataset.language = currentLanguage;

  window.dispatchEvent(
    new CustomEvent("planner:routechange", {
      detail: {
        page: currentRoute,
        language: currentLanguage,
        valid: route.valid
      }
    })
  );
}

function changeRouteLanguage(language) {
  if (!SUPPORTED_LANGUAGES.includes(language)) {
    return false;
  }

  currentLanguage = language;

  navigateTo(currentRoute, {
    language,
    replace: true
  });

  return true;
}

function initRouter() {
  window.addEventListener("hashchange", handleRouteChange);
  window.addEventListener("popstate", handleRouteChange);

  const startParam = getEitaaStartParam();
  if (ROUTES.includes(startParam)) {
    // Only known internal page IDs are accepted as deep links.
    history.replaceState(null, "", buildRoute(DEFAULT_LANGUAGE, startParam));
  } else if (!window.location.hash.startsWith("#/")) {
    const route = resolveRoute();

    const initialRoute = buildRoute(
      route.language,
      route.valid ? route.page : "home"
    );

    history.replaceState(null, "", initialRoute);
  }

  handleRouteChange();
}

export {
  ROUTES,
  initRouter,
  navigateTo,
  changeRouteLanguage,
  resolveRoute,
  buildRoute,
  getEitaaStartParam
};
