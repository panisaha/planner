
/* =========================================
   MY PLANNER
   Main Application Controller
   Eitaa Edition
========================================= */

// Shared Modules
import { initStore } from "./store.js";
import { initEvents } from "./events.js";
import { initSettings } from "./settings.js";
import { initNavigation } from "./navigation.js";
import { initRouter } from "./router.js";
import { initNotifications } from "./notifications.js";
import { initSearch } from "./search.js";


// Application Configuration
const APP_CONFIG = {
  name: "My Planner",
  version: "1.0.0",
  platform: "Eitaa",
  defaultLanguage: "fa",
  defaultTheme: "dark",
  defaultPage: "home"
};


// Main Application
const App = {

  isReady: false,

  config: APP_CONFIG,

  modules: {},


  // Start Application
  async start() {

    try {

      console.log("My Planner is starting...");

      // Initialize Shared Data
      await initStore();

      // Initialize Event System
      initEvents();

      // Initialize User Settings
      await initSettings();

      // Initialize Navigation
      initNavigation();

      // Initialize Page Router
      this.modules.router = initRouter();

      // Initialize Notifications
      initNotifications();

      // Initialize Global Search
      initSearch();

      // Open Home Page
      await this.openHome();

      // Application Ready
      this.isReady = true;

      this.hideLoadingScreen();

      console.log("My Planner is ready.");

    } catch (error) {

      console.error(
        "My Planner initialization failed:",
        error
      );

      this.showError();

    }

  },


  // Open Home Page
  async openHome() {

    if (!this.modules.router) {
      throw new Error("Router is not initialized.");
    }

    await this.modules.router.navigate(
      this.config.defaultPage
    );

  },


  // Hide Loading Screen
  hideLoadingScreen() {

    const loadingScreen =
      document.getElementById("loading-screen");

    if (!loadingScreen) return;

    loadingScreen.classList.add("loading-hidden");

    setTimeout(() => {
      loadingScreen.remove();
    }, 500);

  },


  // Show Application Error
  showError() {

    const loadingScreen =
      document.getElementById("loading-screen");

    if (!loadingScreen) return;

    loadingScreen.innerHTML = `
      <div class="loader-content">

        <h1>My Planner</h1>

        <p>
          بارگذاری برنامه با مشکل مواجه شد.
        </p>

        <button id="retry-loading">
          تلاش دوباره
        </button>

      </div>
    `;

    const retryButton =
      document.getElementById("retry-loading");

    retryButton?.addEventListener("click", () => {
      window.location.reload();
    });

  }

};


// Start Application
document.addEventListener("DOMContentLoaded", () => {
  App.start();
});


// Global Application Access
window.MyPlanner = App;
