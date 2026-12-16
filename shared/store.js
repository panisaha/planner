
/* =====================================
   MY PLANNER — CENTRAL DATA STORE
   ===================================== */

const STORAGE_KEY = "my-planner-data";

const DEFAULT_DATA = {
  tasks: [],
  events: [],
  goals: [],
  habits: [],
  focusSessions: [],
  journalEntries: [],
  moodEntries: [],
  studySubjects: [],
  studySessions: [],
  transactions: [],
  reminders: [],
  books: [],
  watchlist: [],
  notes: [],
  dailyReviews: [],
  supportRequests: [],
  archive: [],
  trash: [],
  settings: {
    language: "fa",
    theme: "dark",
    calendar: "persian",
    numberFormat: "fa"
  }
};

let state = structuredClone(DEFAULT_DATA);

const listeners = new Set();

function cloneData(value) {
  return structuredClone(value);
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      state = cloneData(DEFAULT_DATA);
      return;
    }

    const parsed = JSON.parse(saved);

    state = {
      ...cloneData(DEFAULT_DATA),
      ...parsed,
      settings: {
        ...DEFAULT_DATA.settings,
        ...(parsed.settings || {})
      }
    };

  } catch (error) {
    console.error("Could not load planner data:", error);
    state = cloneData(DEFAULT_DATA);
  }
}

function saveData() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(state)
    );

    return true;

  } catch (error) {
    console.error("Could not save planner data:", error);
    return false;
  }
}

function getState() {
  return cloneData(state);
}

function getCollection(name) {
  if (!Array.isArray(state[name])) {
    return [];
  }

  return cloneData(state[name]);
}

function notify(change) {
  const snapshot = getState();

  listeners.forEach(listener => {
    try {
      listener({
        change,
        state: snapshot
      });
    } catch (error) {
      console.error("Store listener error:", error);
    }
  });

  window.dispatchEvent(
    new CustomEvent("planner:datachange", {
      detail: {
        change,
        state: snapshot
      }
    })
  );
}

function setCollection(name, items) {
  if (!Array.isArray(state[name])) {
    throw new Error(`Unknown collection: ${name}`);
  }

  state[name] = cloneData(items);

  saveData();
  notify({ type: "collection:set", collection: name });

  return getCollection(name);
}

function addItem(collection, item) {
  if (!Array.isArray(state[collection])) {
    throw new Error(`Unknown collection: ${collection}`);
  }

  const newItem = {
    id: item.id || crypto.randomUUID(),
    createdAt: item.createdAt || new Date().toISOString(),
    ...cloneData(item)
  };

  state[collection].push(newItem);

  saveData();
  notify({ type: "item:add", collection, id: newItem.id });

  return cloneData(newItem);
}

function updateItem(collection, id, updates) {
  if (!Array.isArray(state[collection])) {
    throw new Error(`Unknown collection: ${collection}`);
  }

  const index = state[collection].findIndex(
    item => item.id === id
  );

  if (index === -1) return null;

  state[collection][index] = {
    ...state[collection][index],
    ...cloneData(updates),
    id
  };

  saveData();
  notify({ type: "item:update", collection, id });

  return cloneData(state[collection][index]);
}

function deleteItem(collection, id) {
  if (!Array.isArray(state[collection])) {
    throw new Error(`Unknown collection: ${collection}`);
  }

  const previousLength = state[collection].length;

  state[collection] = state[collection].filter(
    item => item.id !== id
  );

  if (state[collection].length === previousLength) {
    return false;
  }

  saveData();
  notify({ type: "item:delete", collection, id });

  return true;
}

function updateSettings(updates) {
  state.settings = {
    ...state.settings,
    ...cloneData(updates)
  };

  saveData();
  notify({ type: "settings:update" });

  return cloneData(state.settings);
}

function subscribe(listener) {
  if (typeof listener !== "function") {
    throw new TypeError("Listener must be a function.");
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}


function moveToBucket(collection, id, bucket) {
  if (!["archive", "trash"].includes(bucket)) throw new Error("Invalid bucket.");
  if (!Array.isArray(state[collection]) || collection === bucket) return null;
  const index = state[collection].findIndex(item => item.id === id);
  if (index < 0) return null;
  const [item] = state[collection].splice(index, 1);
  const moved = { ...item, originalCollection: collection, movedAt: new Date().toISOString() };
  state[bucket].push(moved);
  saveData();
  notify({ type: "item:move", collection, bucket, id });
  return cloneData(moved);
}
function archiveItem(collection, id) { return moveToBucket(collection, id, "archive"); }
function moveToTrash(collection, id) { return moveToBucket(collection, id, "trash"); }
function moveArchivedItemToTrash(id) {
  const index = state.archive.findIndex(item => item.id === id);
  if (index < 0) return null;
  const [item] = state.archive.splice(index, 1);
  state.trash.push({ ...item, movedAt: new Date().toISOString() });
  saveData();
  notify({ type: "item:move", bucket: "archive", target: "trash", id });
  return cloneData(item);
}
function restoreBucketItem(bucket, id) {
  if (!["archive", "trash"].includes(bucket)) throw new Error("Invalid bucket.");
  const index = state[bucket].findIndex(item => item.id === id);
  if (index < 0) return null;
  const [item] = state[bucket].splice(index, 1);
  const target = Array.isArray(state[item.originalCollection]) ? item.originalCollection : "notes";
  const restored = { ...item };
  delete restored.originalCollection;
  delete restored.movedAt;
  state[target].push(restored);
  saveData();
  notify({ type: "item:restore", bucket, collection: target, id });
  return cloneData(restored);
}
function permanentlyDeleteBucketItem(bucket, id) {
  if (!["archive", "trash"].includes(bucket)) throw new Error("Invalid bucket.");
  const before = state[bucket].length;
  state[bucket] = state[bucket].filter(item => item.id !== id);
  if (state[bucket].length === before) return false;
  saveData();
  notify({ type: "item:permanent-delete", bucket, id });
  return true;
}

function clearAllData() {
  state = cloneData(DEFAULT_DATA);

  saveData();
  notify({ type: "data:reset" });
}

loadData();

export {
  getState,
  getCollection,
  setCollection,
  addItem,
  updateItem,
  deleteItem,
  archiveItem,
  moveToTrash,
  restoreBucketItem,
  moveArchivedItemToTrash,
  permanentlyDeleteBucketItem,
  updateSettings,
  subscribe,
  clearAllData,
  saveData,
  loadData
};
