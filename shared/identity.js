/* MY PLANNER — LOCAL IDENTITY */
const IDENTITY_KEY = "my-planner-identity-v1";
const NEXT_GUEST_ID_KEY = "my-planner-next-guest-id-v1";
const FIRST_GUEST_ID = 1001;

function nextGuestId() {
  let next = Number(localStorage.getItem(NEXT_GUEST_ID_KEY));
  if (!Number.isSafeInteger(next) || next < FIRST_GUEST_ID || next > 99999) next = FIRST_GUEST_ID;
  localStorage.setItem(NEXT_GUEST_ID_KEY, String(next + 1));
  return String(next);
}
function formatGuestName(id) {
  return "کاربر " + new Intl.NumberFormat("fa-IR").format(Number(id));
}
function getIdentity() {
  try {
    const value = JSON.parse(localStorage.getItem(IDENTITY_KEY) || "null");
    if (!value || typeof value.displayName !== "string") return null;
    if (value.type === "guest" && Number(value.id) >= 100000) {
      value.id = nextGuestId();
      value.displayName = formatGuestName(value.id);
      localStorage.setItem(IDENTITY_KEY, JSON.stringify(value));
    }
    return value;
  } catch { return null; }
}
function setIdentity(identity) {
  if (!identity || typeof identity.displayName !== "string") throw new TypeError("A display name is required.");
  localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity));
  return identity;
}
function createGuestIdentity() {
  const existing = getIdentity();
  if (existing) return existing;
  const id = nextGuestId();
  const identity = {
    id,
    displayName: formatGuestName(id),
    type: "guest",
    createdAt: new Date().toISOString()
  };
  try { localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity)); }
  catch (error) { console.error("Could not save guest identity:", error); }
  return identity;
}
export { getIdentity, createGuestIdentity, setIdentity };