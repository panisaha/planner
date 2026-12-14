
/* =====================================
   MY PLANNER — MODAL MANAGER
   ===================================== */

const ModalManager = {
  overlay: null,
  activeModal: null,

  init() {
    this.overlay = document.getElementById("modal-overlay");

    if (!this.overlay) return;

    this.overlay.addEventListener("click", event => {
      if (event.target === this.overlay) {
        this.close();
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && this.activeModal) {
        this.close();
      }
    });
  },

  open(content, options = {}) {
    if (!this.overlay) this.init();
    if (!this.overlay) return false;

    const {
      title = "",
      closeButton = true,
      size = "medium"
    } = options;

    const modal = document.createElement("section");
    modal.className = `modal modal-${size}`;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    if (title) {
      const heading = document.createElement("h2");
      heading.className = "modal-title";
      heading.textContent = title;
      modal.appendChild(heading);
    }

    if (closeButton) {
      const close = document.createElement("button");
      close.type = "button";
      close.className = "modal-close";
      close.textContent = "×";
      close.setAttribute("aria-label", "Close");

      close.addEventListener("click", () => this.close());

      modal.appendChild(close);
    }

    const body = document.createElement("div");
    body.className = "modal-body";

    if (content instanceof Node) {
      body.appendChild(content);
    } else {
      body.textContent = String(content ?? "");
    }

    modal.appendChild(body);

    this.overlay.replaceChildren(modal);
    this.overlay.hidden = false;
    this.activeModal = modal;

    document.body.classList.add("modal-open");

    const firstButton = modal.querySelector(
      "button, input, textarea, select"
    );

    firstButton?.focus();

    return modal;
  },

  close() {
    if (!this.overlay || !this.activeModal) return;

    this.overlay.hidden = true;
    this.overlay.replaceChildren();

    this.activeModal = null;

    document.body.classList.remove("modal-open");
  },

  isOpen() {
    return Boolean(this.activeModal);
  }
};

export default ModalManager;
