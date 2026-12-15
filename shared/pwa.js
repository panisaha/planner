const PWA = {
  async registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return false;
    if (!window.isSecureContext) return false;
    try {
      await navigator.serviceWorker.register("./sw.js", { scope: "./" });
      return true;
    } catch (error) {
      console.warn("PWA offline support could not be registered:", error);
      return false;
    }
  }
};
export default PWA;
