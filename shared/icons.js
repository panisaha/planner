
/* =====================================
   MY PLANNER — ICON MANAGER
   ===================================== */

const ICON_PATH = "./assets/icons/";

const ICONS = {
  home: "home",
  calendar: "calendar-days",
  tasks: "list-checks",
  journal: "book-heart",
  goals: "target",
  focus: "timer",
  study: "graduation-cap",
  finance: "wallet",
  statistics: "chart-no-axes-column-increasing",
  ai: "brain-circuit",
  reminders: "bell",
  habits: "sprout",
  mood: "heart-pulse",
  bookshelf: "library",
  watchlist: "clapperboard",
  notes: "notebook-pen",
  dashboard: "layout-dashboard",
  settings: "settings",
  support: "headset",
  archive: "archive",
  trash: "trash-2",
  search: "search",
  add: "plus",
  edit: "pencil",
  delete: "trash",
  close: "x",
  check: "check",
  back: "arrow-left",
  next: "arrow-right",
  menu: "menu",
  more: "ellipsis",
  notification: "bell-ring",
  sun: "sun",
  moon: "moon",
  language: "languages",
  filter: "filter",
  sort: "arrow-up-down",
  download: "download",
  upload: "upload",
  attachment: "paperclip",
  send: "send",
  save: "save",
  clock: "clock",
  calendarCheck: "calendar-check",
  star: "star",
  heart: "heart",
  help: "circle-help"
};

const IconManager = {
  getPath(name) {
    const fileName = ICONS[name];

    if (!fileName) {
      console.warn(`Unknown icon: ${name}`);
      return null;
    }

    return `${ICON_PATH}${fileName}.svg`;
  },

  create(name, options = {}) {
    const path = this.getPath(name);

    if (!path) return null;

    const {
      className = "app-icon",
      size = 20,
      label = ""
    } = options;

    const image = document.createElement("img");

    image.src = path;
    image.alt = label;
    image.width = size;
    image.height = size;
    image.className = className;

    if (!label) {
      image.setAttribute("aria-hidden", "true");
    }

    image.loading = "lazy";

    return image;
  },

  set(element, name) {
    const path = this.getPath(name);

    if (!element || !path) return false;

    element.src = path;
    return true;
  },

  getNames() {
    return Object.keys(ICONS);
  }
};

export { ICONS, IconManager };
export default IconManager;
