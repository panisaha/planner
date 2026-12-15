/* EITAA WEB APP BRIDGE
   SDK: https://developer.eitaa.com/eitaa-web-app.js
   initDataUnsafe is display-only; server verifies raw initData. */
const getWebApp = () => window.Eitaa?.WebApp || null;
const EitaaBridge = {
  isAvailable() { return Boolean(getWebApp()); },
  getInitData() { return getWebApp()?.initData || ""; },
  getUser() {
    const user = getWebApp()?.initDataUnsafe?.user;
    if (!user || user.id == null) return null;
    return {
      id: String(user.id),
      firstName: user.first_name || "",
      lastName: user.last_name || "",
      username: user.username || "",
      allowsWriteToPm: user.allows_write_to_pm === true
    };
  },
  requestWriteAccess() {
    const webApp = getWebApp();
    if (typeof webApp?.requestWriteAccess !== "function") {
      return Promise.resolve({ supported: false, granted: false });
    }
    return new Promise(resolve => {
      try {
        webApp.requestWriteAccess(granted => resolve({ supported: true, granted: granted === true }));
      } catch {
        resolve({ supported: true, granted: false });
      }
    });
  },
  async sendMessageRequest(payload) {
    const initData = this.getInitData();
    if (!initData) return { sent: false, reason: "eitaa_init_data_missing" };
    const base = document.querySelector('meta[name="planner-api-base"]')?.content || "";
    const endpoint = base ? base.replace(/\/$/,"") + "/api/eitaa/messages" : new URL("api/eitaa/messages", window.location.href).toString();
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ ...payload, initData })
      });
      const result = await response.json().catch(() => ({}));
      return response.ok && result.ok === true
        ? { sent: true, duplicate: result.duplicate === true }
        : { sent: false, reason: result.error || "server_rejected", status: response.status };
    } catch {
      return { sent: false, reason: "network_error" };
    }
  }
};
export default EitaaBridge;
