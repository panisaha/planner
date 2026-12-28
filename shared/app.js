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
    try {
      await this.loadModules();
      this.modules.pwa.default.registerServiceWorker();
      await this.modules.language.initLanguage();
      this.modules.theme.default.init();
      this.modules.messages.default.init();
      this.modules.navigation.initNavigation();
      this.modules.pages.initPages();
      this.modules.router.initRouter();
      this.modules.notifications.init();
      window.Eitaa?.WebApp?.ready?.();
      this.started = true;
      document.documentElement.dataset.appReady = "true";
      document.getElementById("loading-screen")?.setAttribute("hidden", "");
      console.log("My Planner initialized successfully.");
      this.modules.onboarding.startEitaaOnboarding().catch(error => console.warn("Eitaa onboarding unavailable:", error));
    } catch (error) {
      console.error("My Planner startup error:", error);
      this.showError();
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

  showError() {
    const container = document.getElementById("page-container");
    if (!container) return;
    const section = document.createElement("section");
    section.className = "page-error";
    const title = document.createElement("h2");
    title.textContent = "راه‌اندازی برنامه ناموفق بود";
    const message = document.createElement("p");
    message.textContent = "لطفاً اتصال اینترنت و بارگذاری فایل‌ها را بررسی و دوباره تلاش کنید.";
    const button = document.createElement("button");
    button.className = "btn btn-primary";
    button.type = "button";
    button.textContent = "تلاش دوباره";
    button.addEventListener("click", () => window.location.reload());
    section.append(title, message, button);
    container.replaceChildren(section);
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => App.init(), { once: true });
} else {
  App.init();
}
window.MyPlanner = App;
