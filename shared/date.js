
/* =====================================
   MY PLANNER — DATE MANAGER
   ===================================== */

import { getLanguage } from "./language.js";
import { getState } from "./store.js";

const DateManager = {
  getCalendar() {
    return getState().settings.calendar || "persian";
  },

  getNumberFormat() {
    return getState().settings.numberFormat || "fa";
  },

  getLocale() {
    return getLanguage() === "fa" ? "fa-IR" : "en-US";
  },

  getDate(date = new Date(), options = {}) {
    const { calendar: requestedCalendar, ...formatOptions } = options;
    const calendar = requestedCalendar || this.getCalendar();

    const locale = calendar === "persian"
      ? "fa-IR-u-ca-persian"
      : "en-US-u-ca-gregory";

    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "long",
      day: "numeric",
      ...formatOptions
    }).format(new Date(date));
  },

  getTime(date = new Date()) {
    return new Intl.DateTimeFormat(this.getLocale(), {
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(date));
  },

  getDateTime(date = new Date()) {
    return `${this.getDate(date)} — ${this.getTime(date)}`;
  },

  formatNumber(value, options = {}) {
    const locale = this.getNumberFormat() === "fa"
      ? "fa-IR"
      : "en-US";

    return new Intl.NumberFormat(locale, options).format(value);
  },

  formatCurrency(value, currency = "IRR") {
    const locale = this.getLocale();

    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0
      }).format(value);
    } catch (error) {
      return this.formatNumber(value);
    }
  },

  getStartOfDay(date = new Date()) {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  },

  getEndOfDay(date = new Date()) {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
  },

  isToday(date) {
    const first = this.getStartOfDay(date).getTime();
    const second = this.getStartOfDay().getTime();

    return first === second;
  },

  isPast(date) {
    return new Date(date).getTime() < Date.now();
  },

  isFuture(date) {
    return new Date(date).getTime() > Date.now();
  },

  getDaysDifference(firstDate, secondDate) {
    const first = this.getStartOfDay(firstDate).getTime();
    const second = this.getStartOfDay(secondDate).getTime();

    return Math.round(
      (second - first) / 86400000
    );
  },

  toISODate(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }
};

export default DateManager;
