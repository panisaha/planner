
/* =====================================
   MY PLANNER — APPLICATION STARTUP
   ===================================== */

const App = {
  version: "1.0.0",

  started: false,

  modules: {},

  async init() {
    if (this.started) return;

    try {
      this.showLoading();

      // Load shared modules
      await this.loadModules();

      // Initialize language
      await this.modules.language.initLanguage();

      // Initialize navigation
      await this.modules.navigation.initNavigation();

      // Initialize router
      await this.modules.router.initRouter();

      this.started = true;

      document.documentElement.dataset.appReady = "true";

      console.log("My Planner initialized successfully.");

    } catch (error) {
      console.error("My Planner startup error:", error);

      this.showError();
    }
  },

  async loadModules() {
    const [language, navigation, router] = await Promise.all([
      import("./language.js"),
      import("./navigation.js"),
      import("./router.js")
    ]);

    this.modules.language = language;
    this.modules.navigation = navigation;
    this.modules.router = router;
  },

  showLoading() {
    const screen = document.getElementById("loading-screen");

    if (screen) {
      screen.hidden = false;
    }
  },

  showError() {
    const container = document.getElementById("page-container");

    if (!container) return;

    container.innerHTML = `
      <section class="page-error">
        <h2>Application Error</h2>
        <p>
          My Planner could not be started.
          Please refresh the page.
        </p>
        <button
          class="btn btn-primary"
          type="button"
          onclick="location.reload()">
          Refresh
        </button>
      </section>
    `;
  }
};

// Start application after HTML is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    App.init();
  }, { once: true });
} else {
  App.init();
}

// Make App available to other modules
window.MyPlanner = App;
