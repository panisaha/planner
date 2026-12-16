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
  const id = String(100000 + Math.floor(Math.random() * 900000));
  const localizedId = new Intl.NumberFormat("fa-IR").format(Number(id));
  const identity = {
    id,
    displayName: "کاربر " + localizedId,
    type: "guest",
    createdAt: new Date().toISOString()
  };
  try { localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity)); }
  catch (error) { console.error("Could not save guest identity:", error); }
  return identity;
}

export { getIdentity, createGuestIdentity };
