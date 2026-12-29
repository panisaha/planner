/* =====================================
   MY PLANNER — APPLICATION STARTUP
   ===================================== */

const App = {
  version: "1.1.0",
  started: false,
  modules: {},

  async init() {
    if (this.started) return;
    this.showLoading();
    let startupPhase = "بارگذاری فایل‌های برنامه";
    try {
      await this.loadModules();
      startupPhase = "راه‌اندازی سرویس آفلاین";
      this.modules.pwa.default.registerServiceWorker();
      startupPhase = "راه‌اندازی زبان";
      await this.modules.language.initLanguage();
      startupPhase = "راه‌اندازی پوسته";
      this.modules.theme.default.init();
      startupPhase = "راه‌اندازی پیام‌ها";
      this.modules.messages.default.init();
      startupPhase = "راه‌اندازی منوها";
      this.modules.navigation.initNavigation();
      startupPhase = "راه‌اندازی صفحه‌ها";
      this.modules.pages.initPages();
      startupPhase = "راه‌اندازی مسیریاب";
      this.modules.router.initRouter();
      startupPhase = "راه‌اندازی اعلان‌ها";
      this.modules.notifications.init();
      window.Eitaa?.WebApp?.ready?.();
      this.started = true;
      document.documentElement.dataset.appReady = "true";
      document.getElementById("loading-screen")?.setAttribute("hidden", "");
      console.log("My Planner initialized successfully.");
      this.modules.onboarding.startEitaaOnboarding().catch(error => console.warn("Eitaa onboarding unavailable:", error));
    } catch (error) {
      console.error("My Planner startup error:", error);
      this.showError(error, startupPhase);
    }
  },

  async loadModules() {
    const [language, navigation, router, theme, messages, pages, onboarding, pwa, appwrite, notifications] = await Promise.all([
      import("./language.js"),
      import("./navigation.js"),
      import("./router.js"),
      import("./theme.js"),
      import("./messages.js"),
      import("./pages.js"),
      import("./onboarding.js"),
      import("./pwa.js"),
      import("./appwrite.js"),
      import("./notifications.js")
    ]);
    Object.assign(this.modules, { language, navigation, router, theme, messages, pages, onboarding, pwa, appwrite, notifications });
  },

  showLoading() {
    const screen = document.getElementById("loading-screen");
    if (screen) screen.hidden = false;
  },

  showError(error, phase = "راه‌اندازی برنامه") {
    const container = document.getElementById("page-container");
    if (!container) return;
    const section = document.createElement("section");
    section.className = "page-error";
    const title = document.createElement("h2");
    title.textContent = "راه‌اندازی برنامه ناموفق بود";
    const message = document.createElement("p");
    message.textContent = "مرحله ناموفق: " + phase;
    const detail = document.createElement("p");
    detail.className = "startup-error-detail";
    detail.dir = "auto";
    detail.textContent = (error?.name ? error.name + ": " : "") + (error?.message || "علت دقیق در دسترس نیست");
    const button = document.createElement("button");
    button.className = "btn btn-primary";
    button.type = "button";
    button.textContent = "تلاش دوباره";
    button.addEventListener("click", () => window.location.reload());
    section.append(title, message, detail, button);
    container.replaceChildren(section);
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => App.init(), { once: true });
} else {
  App.init();
}
window.MyPlanner = App;
