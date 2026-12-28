import { getIdentity } from "./identity.js";

/* =====================================
   MY PLANNER — ROUTER
   ===================================== */

const ROUTES = [
  "welcome", "register", "profile", "help",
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
let eitaaBackButtonBound = false;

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

  if (!getIdentity() && !["welcome","register"].includes(page)) page = "welcome";
  if (getIdentity() && page === "welcome") page = "home";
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
  const state = {
    myPlanner: true,
    route: page,
    previous: replace ? (history.state?.myPlanner ? history.state.previous : null) : currentRoute
  };

  if (replace) {
    history.replaceState(state, "", route);
  } else {
    history.pushState(state, "", route);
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

  const backButton = window.Eitaa?.WebApp?.BackButton;
  if (currentRoute === "home") backButton?.hide?.();
  else backButton?.show?.();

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
    history.replaceState(
      { myPlanner: true, route: startParam, previous: null },
      "",
      buildRoute(DEFAULT_LANGUAGE, startParam)
    );
  } else if (!window.location.hash.startsWith("#/")) {
    const route = resolveRoute();
    const page = route.valid ? route.page : "home";
    history.replaceState(
      { myPlanner: true, route: page, previous: null },
      "",
      buildRoute(route.language, getIdentity() ? page : "welcome")
    );
  } else if (!history.state?.myPlanner) {
    const route = resolveRoute();
    history.replaceState(
      { myPlanner: true, route: route.page, previous: null },
      "",
      buildRoute(route.language, route.valid ? route.page : "home")
    );
  }

  const backButton = window.Eitaa?.WebApp?.BackButton;
  if (backButton && !eitaaBackButtonBound) {
    backButton.onClick?.(() => {
      const state = window.history.state;
      if (state?.myPlanner && state.previous) {
        window.history.back();
      } else if (currentRoute !== "home") {
        navigateTo("home", { replace: true });
      }
    });
    eitaaBackButtonBound = true;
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
