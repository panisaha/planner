/* =====================================
   MY PLANNER — APPWRITE CLIENT
   ===================================== */

const APPWRITE_CONFIG = Object.freeze({
  endpoint: "https://fra.cloud.appwrite.io/v1",
  projectId: "6b2272e4001ae2655709"
});

function createAppwriteClient() {
  if (!window.Appwrite?.Client) {
    throw new Error("Appwrite Web SDK did not load.");
  }

  const client = new window.Appwrite.Client()
    .setEndpoint(APPWRITE_CONFIG.endpoint)
    .setProject(APPWRITE_CONFIG.projectId);

  const account = new window.Appwrite.Account(client);
  const tablesDB = window.Appwrite.TablesDB ? new window.Appwrite.TablesDB(client) : null;
  return { client, account, tablesDB };
}

let services;

try {
  services = createAppwriteClient();
  console.info("Appwrite client initialized.");
} catch (error) {
  console.error("Appwrite initialization error:", error);
  services = {
    client: null,
    account: null,
    tablesDB: null
  };
}

export const appwriteConfig = APPWRITE_CONFIG;
export const client = services.client;
export const account = services.account;
export const tablesDB = services.tablesDB;
export const isAppwriteReady = Boolean(client && account);
