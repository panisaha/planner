/* MY PLANNER — LOCAL BROWSER NOTIFICATIONS
   Notifications are evaluated while the app is open. Background delivery while
   the app is fully closed requires a push service and server-side scheduling. */
const FIRED_KEY = "my-planner-notification-fired-v1";
let timer = null;
let visibilityHandler = null;

function readFired() {
  try { return JSON.parse(localStorage.getItem(FIRED_KEY) || "{}") || {}; }
  catch { return {}; }
}
function writeFired(value) {
  try {
    const entries = Object.entries(value).sort((a,b) => b[1] - a[1]).slice(0,500);
    localStorage.setItem(FIRED_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {}
}
function dayKey(date) {
  return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
}
function occurrenceMatches(item, now) {
  const date = String(item.date || item.dueDate || "");
  if (!date) return false;
  const today = dayKey(now);
  if (item.repeat === "daily") return date <= today;
  if (item.repeat === "weekly") {
    const base = new Date(date+"T12:00:00");
    return date <= today && base.getDay() === now.getDay();
  }
  if (item.repeat === "monthly") {
    const base = new Date(date+"T12:00:00");
    return date <= today && base.getDate() === now.getDate();
  }
  if (item.repeat === "yearly") {
    const base = new Date(date+"T12:00:00");
    return date <= today && base.getMonth() === now.getMonth() && base.getDate() === now.getDate();
  }
  return date === today;
}
async function displayNotification(title, body, tag, data=null) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return false;
  const options = { body: String(body || "").slice(0,240), tag, data: data || {}, renotify: false, icon: "./assets/icons/app-icon.svg", badge: "./assets/icons/app-icon.svg" };
  try {
    if ("serviceWorker" in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration?.showNotification) {
        await registration.showNotification(title, options);
        return true;
      }
    }
  } catch (error) { console.warn("Service worker notification failed:", error); }
  try { new Notification(title, options); return true; }
  catch (error) { console.warn("Browser notification failed:", error); return false; }
}
async function check() {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const state = window.MyPlanner?.modules?.store?.getState?.();
  // The store is exposed by the app module during initialization; fallback to
  // the app's local data snapshot for older startup sequences.
  const data = state || (() => { try { return JSON.parse(localStorage.getItem("my-planner-data") || "{}"); } catch { return {}; } })();
  const settings = data.settings || {};
  if (settings.notificationsEnabled === false) return;
  const now = new Date(), today = dayKey(now), currentTime = now.toTimeString().slice(0,5);
  const fired = readFired(), pending = [];

  if (settings.taskNotifications !== false) {
    (data.tasks || []).filter(item => item.status !== "completed" && item.dueDate === today).forEach(item => {
      const taskTime = item.time || "09:00";
      if (currentTime < taskTime) return;
      pending.push({ key:"task:"+item.id+":"+today, title:"یادآوری وظیفه · My Planner", body:(item.title || "یک وظیفه برای امروز داری.") + (item.time ? " · "+item.time : "") });
    });
  }
  if (settings.eventNotifications !== false) {
    (data.events || []).filter(item => occurrenceMatches(item, now) && item.time && item.time <= currentTime).forEach(item => {
      const keyDate = item.repeat && item.repeat !== "none" ? today : String(item.date);
      pending.push({ key:"event:"+item.id+":"+keyDate, title:"یادآوری رویداد · My Planner", body:(item.title || "رویداد") + (item.time ? " · "+item.time : "") });
    });
  }
  if (settings.notificationsEnabled !== false) {
    (data.reminders || []).filter(item => item.status !== "completed" && occurrenceMatches(item, now) && item.time && item.time <= currentTime).forEach(item => {
      const keyDate = item.repeat && item.repeat !== "none" ? today : String(item.date);
      pending.push({ key:"reminder:"+item.id+":"+keyDate, title:"یادآور · My Planner", body:item.title || "زمان یادآوری رسیده است." });
    });
  }

  for (const item of pending) {
    if (fired[item.key]) continue;
    const shown = await displayNotification(item.title, item.body, item.key);
    if (shown) fired[item.key] = Date.now();
  }
  writeFired(fired);
}
function init() {
  if (timer) return;
  check().catch(error => console.warn("Notification check failed:", error));
  timer = setInterval(() => check().catch(error => console.warn("Notification check failed:", error)), 15000);
  visibilityHandler = () => { if (!document.hidden) check().catch(error => console.warn("Notification check failed:", error)); };
  document.addEventListener("visibilitychange", visibilityHandler);
}
async function requestPermission() {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.requestPermission();
}
async function test() {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission !== "granted") return false;
  return displayNotification("اعلان آزمایشی My Planner", "اعلان‌های برنامه آماده‌اند.", "my-planner-test");
}
async function notify(title, body, tag="my-planner-notification", data=null) { return displayNotification(title, body, tag, data); }
export { init, requestPermission, test, check, notify };
