
/* =====================================
   MY PLANNER — GLOBAL SEARCH
   ===================================== */

import { getState } from "./store.js";

const SEARCHABLE_COLLECTIONS = [
  "tasks",
  "events",
  "goals",
  "journalEntries",
  "dailyReviews",
  "moodEntries",
  "habits",
  "focusSessions",
  "studySubjects",
  "studySessions",
  "transactions",
  "reminders",
  "books",
  "watchlist",
  "notes",
  "supportRequests"
];

const SearchManager = {
  normalize(value) {
    return String(value ?? "")
      .toLocaleLowerCase()
      .normalize("NFD")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک")
      .normalize("NFC")
      .trim();
  },

  getSearchableText(item) {
    return [
      item.title,
      item.name,
      item.description,
      item.content,
      item.text,
      item.body,
      item.note,
      item.details,
      item.subtitle,
      item.category,
      item.author,
      item.subject,
      item.subjectName,
      item.taskName,
      Array.isArray(item.tags) ? item.tags.join(" ") : item.tags
    ]
      .filter(value => value !== undefined && value !== null && value !== "")
      .join(" ");
  },

  search(query, options = {}) {
    const term = this.normalize(query);

    if (!term) return [];

    const {
      collections = SEARCHABLE_COLLECTIONS,
      limit = 50
    } = options;

    const data = getState();
    const results = [];

    for (const collection of collections) {
      const items = data[collection];

      if (!Array.isArray(items)) continue;

      for (const item of items) {
        const searchableText = this.normalize(this.getSearchableText(item));
        const terms = term.split(/\\s+/).filter(Boolean);
        if (!terms.every(part => searchableText.includes(part))) continue;

        results.push({
          id: item.id,
          collection,
          title: item.title || item.name || item.subject || item.topic || item.category || (item.date ? String(item.date) : "") || (item.content || item.text || "").slice(0, 72) || "بدون عنوان",
          description: item.description || item.content || item.text || item.note || item.subject || item.category || "",
          item
        });

        if (results.length >= limit) {
          return results;
        }
      }
    }

    return results;
  },

  clear(container) {
    if (container) {
      container.replaceChildren();
    }
  },

  renderResults(container, results, onSelect) {
    if (!container) return;

    container.replaceChildren();

    if (!results.length) {
      const empty = document.createElement("p");
      empty.className = "search-empty";
      empty.textContent = "No results found.";

      container.appendChild(empty);
      return;
    }

    results.forEach(result => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "search-result";

      const title = document.createElement("span");
      title.className = "search-result-title";
      title.textContent = result.title;

      const description = document.createElement("span");
      description.className = "search-result-description";
      description.textContent = result.description;

      button.append(title, description);

      button.addEventListener("click", () => {
        if (typeof onSelect === "function") {
          onSelect(result);
        }
      });

      container.appendChild(button);
    });
  }
};

export default SearchManager;
export { SEARCHABLE_COLLECTIONS };
