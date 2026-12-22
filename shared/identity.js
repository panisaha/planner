/* MY PLANNER — SERVER-ALLOCATED GUEST IDENTITY */
const IDENTITY_KEY = "my-planner-identity-v1";
const IDENTITY_ENDPOINT = "/api/identity/guest";

function formatGuestName(id) {
  return "کاربر " + new Intl.NumberFormat("fa-IR").format(Number(id));
}
function getIdentity() {
  try {
    const value = JSON.parse(localStorage.getItem(IDENTITY_KEY) || "null");
    return value && typeof value.displayName === "string" ? value : null;
  } catch { return null; }
}
function setIdentity(identity) {
  if (!identity || typeof identity.displayName !== "string") throw new TypeError("A display name is required.");
  localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  return identity;
}
async function createGuestIdentity() {
  const existing = getIdentity();
  if (existing) return existing;

  const pendingKey = "my-planner-guest-request-v1";
  let requestId = localStorage.getItem(pendingKey);
  if (!requestId) {
    requestId = crypto.randomUUID();
    localStorage.setItem(pendingKey, requestId);
  }

  const response = await fetch(IDENTITY_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ requestId })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok !== true || !result.identity) {
    throw new Error(result.error || "ساخت شناسه از سرور ناموفق بود.");
  }

  const identity = {
    id: String(result.identity.id),
    displayName: result.identity.displayName || formatGuestName(result.identity.id),
    type: "guest",
    createdAt: result.identity.createdAt
  };
  setIdentity(identity);
  localStorage.removeItem(pendingKey);
  return identity;
}
export { getIdentity, createGuestIdentity, setIdentity };
