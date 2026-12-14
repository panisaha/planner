
/* =====================================
   MY PLANNER — MESSAGE MANAGER
   ===================================== */

import { translate } from "./language.js";

const MessageManager = {
  toastContainer: null,
  notificationContainer: null,

  init() {
    this.toastContainer = document.getElementById("toast-container");
    this.notificationContainer = document.getElementById(
      "notification-container"
    );
  },

  getText(key, fallback) {
    return translate(key, fallback);
  },

  showToast(message, type = "success", duration = 3000) {
    if (!this.toastContainer) this.init();
    if (!this.toastContainer) return null;

    const toast = document.createElement("div");

    toast.className = `toast notification-${type}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;

    this.toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, duration);

    return toast;
  },

  showSuccess(key = "messages.saved") {
    return this.showToast(
      this.getText(key, "Saved successfully"),
      "success"
    );
  },

  showError(key = "messages.unknownError") {
    return this.showToast(
      this.getText(key, "Something went wrong"),
      "error",
      4500
    );
  },

  showWarning(message) {
    return this.showToast(message, "warning", 4000);
  },

  showNotification(message, type = "info") {
    if (!this.notificationContainer) this.init();
    if (!this.notificationContainer) return null;

    const notification = document.createElement("div");

    notification.className = `notification notification-${type}`;
    notification.setAttribute("role", "status");
    notification.textContent = message;

    this.notificationContainer.appendChild(notification);

    return notification;
  },

  clearNotifications() {
    if (!this.notificationContainer) this.init();

    if (this.notificationContainer) {
      this.notificationContainer.replaceChildren();
    }
  },

  clearToasts() {
    if (!this.toastContainer) this.init();

    if (this.toastContainer) {
      this.toastContainer.replaceChildren();
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  MessageManager.init();
});

document.addEventListener("planner:languagechange", () => {
  MessageManager.init();
});

export default MessageManager;

export const showToast = (...args) =>
  MessageManager.showToast(...args);

export const showSuccess = (...args) =>
  MessageManager.showSuccess(...args);

export const showError = (...args) =>
  MessageManager.showError(...args);

export const showWarning = (...args) =>
  MessageManager.showWarning(...args);

export const showNotification = (...args) =>
  MessageManager.showNotification(...args);
