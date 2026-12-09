import { settings } from "../config/settings.js";

export function debug(...args) {
  if (settings.app.debug) {
    console.log(...args);
  }

  return;
}
