/* Notification queue contract.
   Sending is intentionally server-side; this module never holds API tokens. */
import EitaaBridge from "./eitaa.js";
const STORAGE_KEY = "my-planner-notification-queue";
const PRIORITY = { critical: 0, high: 1, normal: 2, low: 3 };
function readQueue() {
  try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
function writeQueue(queue) { localStorage.setItem(STORAGE_KEY, JSON.stringify(queue.slice(-250))); }
function enqueue(message) {
  if (!message || !message.text) throw new TypeError("Notification text is required.");
  const queue = readQueue();
  const id = message.id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
  if (queue.some(item => item.id === id)) return id;
  queue.push({ id, text: String(message.text).slice(0, 1800), priority: message.priority || "normal", createdAt: new Date().toISOString(), status: "queued" });
  queue.sort((a,b) => (PRIORITY[a.priority] ?? 2) - (PRIORITY[b.priority] ?? 2));
  writeQueue(queue);
  return id;
}
function getQueue() { return readQueue(); }
async function requestPermission() { return EitaaBridge.requestWriteAccess(); }
async function flush() {
  const queue = readQueue();
  const item = queue.find(entry => entry.status === "queued");
  if (!item) return { sent: false, reason: "empty" };
  const user = EitaaBridge.getUser();
  if (!user || !user.allowsWriteToPm) return { sent: false, reason: "user_or_permission_missing" };
  const result = await EitaaBridge.sendMessageRequest({ userId: user.id, text: item.text, notificationId: item.id });
  if (result.sent) {
    const next = readQueue().map(entry => entry.id === item.id ? { ...entry, status: "submitted" } : entry);
    writeQueue(next);
  }
  return result;
}
export { enqueue, getQueue, requestPermission, flush };
