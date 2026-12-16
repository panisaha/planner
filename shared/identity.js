/* MY PLANNER — LOCAL IDENTITY */
const IDENTITY_KEY = "my-planner-identity-v1";

function getIdentity() {
  try {
    const value = JSON.parse(localStorage.getItem(IDENTITY_KEY) || "null");
    return value && typeof value.displayName === "string" ? value : null;
  } catch { return null; }
}

function createGuestIdentity() {
  const existing = getIdentity();
  if (existing) return existing;
  const number = Math.floor(100 + Math.random() * 900);
  const identity = {
    id: "guest-" + crypto.randomUUID(),
    displayName: "کاربر " + number,
    type: "guest",
    createdAt: new Date().toISOString()
  };
  try { localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity)); }
  catch (error) { console.error("Could not save guest identity:", error); }
  return identity;
}

export { getIdentity, createGuestIdentity };
