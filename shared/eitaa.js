/* EITAA BRIDGE — safe client-side capability detection only.
   Never place an Eitaa bot/program token in this file or in browser storage.
   Server endpoint must verify Eitaa init data and enforce consent/quota. */
const EitaaBridge = {
  getUser() {
    const webApp = window.Eitaa?.WebApp || window.EitaaWebApp || null;
    const user = webApp?.initDataUnsafe?.user || webApp?.user || null;
    if (!user || user.id == null) return null;
    return {
      id: String(user.id),
      firstName: user.first_name || user.firstName || "",
      lastName: user.last_name || user.lastName || "",
      username: user.username || "",
      allowsWriteToPm: Boolean(user.allows_write_to_pm)
    };
  },
  async requestWriteAccess() {
    const webApp = window.Eitaa?.WebApp || window.EitaaWebApp || null;
    if (typeof webApp?.requestWriteAccess !== "function") {
      return { supported: false, granted: false };
    }
    try {
      const result = await webApp.requestWriteAccess();
      return { supported: true, granted: result === true || result?.status === "allowed" };
    } catch (error) {
      return { supported: true, granted: false, error: "permission_not_granted" };
    }
  },
  async sendMessageRequest(payload) {
    const endpoint = document.querySelector('meta[name="planner-api-base"]')?.content;
    if (!endpoint) return { sent: false, reason: "server_not_configured" };
    const response = await fetch(endpoint.replace(/\/$/,"") + "/eitaa/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(payload)
    });
    if (!response.ok) return { sent: false, reason: "server_rejected", status: response.status };
    return { sent: true };
  }
};
export default EitaaBridge;
