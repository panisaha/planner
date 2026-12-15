/* EITAA FIRST-OPEN WELCOME FLOW */
import EitaaBridge from "./eitaa.js";
import { showToast } from "./messages.js";

const ASKED_KEY = "my-planner-eitaa-permission-asked";
const WELCOME_ID = "my-planner-welcome-v1";

async function startEitaaOnboarding() {
  if (!EitaaBridge.isAvailable()) return { available: false };
  let user = EitaaBridge.getUser();
  if (!user) return { available: true, authenticated: false };

  let asked = false;
  try { asked = localStorage.getItem(ASKED_KEY) === "yes"; } catch {}
  if (!asked) {
    let permission;
    try { permission = await EitaaBridge.requestWriteAccess(); }
    catch { permission = { granted: false }; }
    try { localStorage.setItem(ASKED_KEY, "yes"); } catch {}
    if (!permission.granted) return { available: true, permission: false };
    user = EitaaBridge.getUser();
  }
  if (!user?.allowsWriteToPm) {
    return { available: true, permission: false, reason: "signed_write_permission_missing" };
  }

  const displayName = String(user.firstName || "دوست من").replace(/[\r\n]/g, " ").slice(0, 80);
  const text = "**سلام " + displayName + " 🌱**\n\nبه My Planner خوش اومدی!\nاز اینجا می‌تونی وظایفت رو مدیریت کنی، برای هدفت برنامه بریزی و قدم‌به‌قدم پیشرفتت رو ببینی.\n\nامیدواریم همراه خوبی برای برنامه‌ریزی روزهات باشیم.";
  const result = await EitaaBridge.sendMessageRequest({
    text,
    notificationId: WELCOME_ID,
    kind: "welcome"
  });
  if (!result.sent && result.reason !== "server_not_configured") {
    console.warn("Eitaa welcome message was not sent:", result.reason);
  }
  return { available: true, permission: true, delivery: result };
}

export { startEitaaOnboarding };
