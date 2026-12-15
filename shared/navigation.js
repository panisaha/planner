
/* =====================================
   MY PLANNER — NAVIGATION
   ===================================== */

import { translate } from "./language.js";
import { navigateTo, ROUTES } from "./router.js";

const NAVIGATION_ITEMS = [
  { id: "home", key: "navigation.home", icon: "home" },
  { id: "calendar", key: "navigation.calendar", icon: "calendar-days" },
  { id: "tasks", key: "navigation.tasks", icon: "list-checks" },
  { id: "journal", key: "navigation.journal", icon: "book-heart" },
  { id: "goals", key: "navigation.goals", icon: "target" },
  { id: "focus", key: "navigation.focus", icon: "timer" },
  { id: "study", key: "navigation.study", icon: "graduation-cap" },
  { id: "finance", key: "navigation.finance", icon: "wallet" },
  { id: "statistics", key: "navigation.statistics", icon: "chart-no-axes-column-increasing" },
  { id: "ai-planner", key: "navigation.aiPlanner", icon: "brain-circuit" },
  { id: "reminders", key: "navigation.reminders", icon: "bell" },
  { id: "habit-garden", key: "navigation.habitGarden", icon: "sprout" },
  { id: "mood", key: "navigation.mood", icon: "heart-pulse" },
  { id: "bookshelf", key: "navigation.bookshelf", icon: "library" },
  { id: "watchlist", key: "navigation.watchlist", icon: "clapperboard" },
  { id: "notes", key: "navigation.notes", icon: "notebook-pen" },
  { id: "life-dashboard", key: "navigation.lifeDashboard", icon: "layout-dashboard" }
];

const GLOBAL_ITEMS = [
  { id: "settings", key: "navigation.settings", icon: "settings" },
  { id: "support", key: "navigation.support", icon: "headset" },
  { id: "archive", key: "navigation.archive", icon: "archive" },
  { id: "trash", key: "navigation.trash", icon: "trash-2" }
];

function createIcon(name) {
  const symbols = {
    home:"⌂", "calendar-days":"▦", "list-checks":"☷", "book-heart":"♡",
    target:"◎", timer:"◷", "graduation-cap":"⌑", wallet:"▤",
    "chart-no-axes-column-increasing":"▥", "brain-circuit":"✳", bell:"♧",
    sprout:"❀", "heart-pulse":"♡", library:"▥", clapperboard:"▣",
    "notebook-pen":"▤", "layout-dashboard":"▦", settings:"⚙",
    headset:"◖", archive:"▣", "trash-2":"⌫"
  };
  const icon = document.createElement("span");
  icon.className = "navigation-icon navigation-icon-fallback";
  icon.textContent = symbols[name] || "•";
  icon.setAttribute("aria-hidden", "true");
  return icon;
}

function createNavigationItem(item, activePage) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "navigation-item";
  button.dataset.page = item.id;

  if (item.id === activePage) {
    button.classList.add("active");
    button.setAttribute("aria-current", "page");
  }

  const icon = createIcon(item.icon);

  const label = document.createElement("span");
  label.className = "navigation-label";
  label.textContent = translate(item.key);

  button.append(icon, label);

  button.addEventListener("click", () => {
    if (ROUTES.includes(item.id)) {
      navigateTo(item.id);
    }
  });

  return button;
}

function renderNavigation(activePage = "home") {
  const container = document.getElementById("main-navigation");

  if (!container) return;

  const nav = document.createElement("div");
  nav.className = "navigation-scroll";

  const list = document.createElement("div");
  list.className = "navigation-list";

  NAVIGATION_ITEMS.forEach(item => {
    list.appendChild(createNavigationItem(item, activePage));
  });

  nav.appendChild(list);

  const global = document.createElement("div");
  global.className = "global-navigation";

  GLOBAL_ITEMS.forEach(item => {
    global.appendChild(createNavigationItem(item, activePage));
  });

  container.replaceChildren(nav, global);
}

function initNavigation() {
  renderNavigation();

  window.addEventListener("planner:routechange", event => {
    renderNavigation(event.detail.page);
  });

  document.addEventListener("planner:languagechange", () => {
    const active = document.querySelector(
      ".navigation-item.active"
    )?.dataset.page || "home";

    renderNavigation(active);
  });
}

export {
  NAVIGATION_ITEMS,
  GLOBAL_ITEMS,
  initNavigation,
  renderNavigation
};
