
/* =====================================
   MY PLANNER — THEME MANAGER
   ===================================== */

import { getState, updateSettings } from "./store.js";

const THEMES = ["dark", "light", "coffee", "rose", "plum", "lavender", "ocean", "sage"];

const ThemeManager = {
  currentTheme: "dark",

  init() {
    const savedTheme = getState().settings.theme;

    this.setTheme(
      THEMES.includes(savedTheme) ? savedTheme : "dark",
      false
    );

    this.listen();
  },

  setTheme(theme, save = true) {
    if (!THEMES.includes(theme)) {
      theme = "dark";
    }

    this.currentTheme = theme;

    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme === "light" ? "light" : "dark";

    if (save) {
      updateSettings({ theme });
    }

    window.dispatchEvent(
      new CustomEvent("planner:themechange", {
        detail: { theme }
      })
    );

    return theme;
  },

  toggle() {
    const nextTheme = this.currentTheme === "dark" || this.currentTheme === "coffee"
      ? "light"
      : "dark";

    return this.setTheme(nextTheme);
  },

  getTheme() {
    return this.currentTheme;
  },

  listen() {
    window.addEventListener("planner:themechange", () => {
      document.querySelectorAll("[data-theme-toggle]").forEach(button => {
        button.setAttribute(
          "aria-label",
          this.currentTheme === "dark"
            ? "Switch to light theme"
            : "Switch to dark theme"
        );

        button.setAttribute(
          "aria-pressed",
          String(this.currentTheme === "dark")
        );
      });
    });
  }
};

export { THEMES };
export default ThemeManager;
