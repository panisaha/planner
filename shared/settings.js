
/* =====================================
   MY PLANNER — SETTINGS MANAGER
   ===================================== */

import {
  getState,
  updateSettings
} from "./store.js";

import {
  setLanguage,
  getLanguage
} from "./language.js";

import ThemeManager from "./theme.js";

const DEFAULT_SETTINGS = {
  language: "fa",
  theme: "dark",
  calendar: "persian",
  numberFormat: "fa",
  weekStartsOn: 6,
  notificationsEnabled: true,
  dailyReviewEnabled: true,
  soundEnabled: false,
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15
};

const SettingsManager = {
  getAll() {
    return {
      ...DEFAULT_SETTINGS,
      ...getState().settings
    };
  },

  get(key) {
    return this.getAll()[key];
  },

  async set(key, value) {
    const allowedKeys = Object.keys(DEFAULT_SETTINGS);

    if (!allowedKeys.includes(key)) {
      throw new Error(`Unknown setting: ${key}`);
    }

    if (key === "language") {
      await setLanguage(value);
    }

    if (key === "theme") {
      ThemeManager.setTheme(value);
    }

    updateSettings({ [key]: value });

    window.dispatchEvent(
      new CustomEvent("planner:settingschange", {
        detail: { key, value }
      })
    );

    return value;
  },

  async update(settings) {
    for (const [key, value] of Object.entries(settings)) {
      await this.set(key, value);
    }

    return this.getAll();
  },

  reset() {
    updateSettings({ ...DEFAULT_SETTINGS });

    ThemeManager.setTheme(DEFAULT_SETTINGS.theme);

    setLanguage(DEFAULT_SETTINGS.language);

    window.dispatchEvent(
      new CustomEvent("planner:settingsreset")
    );

    return this.getAll();
  }
};

export default SettingsManager;
export { DEFAULT_SETTINGS };
