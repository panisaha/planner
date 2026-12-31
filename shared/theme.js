
/* =====================================
   MY PLANNER — THEME MANAGER
   ===================================== */

import { getState, updateSettings } from "./store.js";

const THEMES = ["dark","light","coffee","rose","plum","lavender","ocean","sage","dark-light","coffee-light","rose-light","plum-light","lavender-light","ocean-light","sage-light"];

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
    document.documentElement.style.colorScheme = theme === "light" || theme.endsWith("-light") ? "light" : "dark";

    const themeColor = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "#4a071c";
    let themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (!themeColorMeta) {
      themeColorMeta = document.createElement("meta");
      themeColorMeta.name = "theme-color";
      document.head.append(themeColorMeta);
    }
    themeColorMeta.content = themeColor;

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
    const base = this.currentTheme.replace(/-light$/, "");
    const nextTheme = this.currentTheme === "light" ? "dark" : this.currentTheme.endsWith("-light") ? base : `${base}-light`;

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
