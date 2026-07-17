// Generic localStorage read/write helpers shared by every feature context
// (menu keeps its own dedicated service since it predates this file).

export function loadJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to save "${key}" to localStorage`, err);
  }
}

export function removeJSON(key) {
  localStorage.removeItem(key);
}

export const STORAGE_KEYS = {
  session: "hilib-pos.session",
  menu: "hilib-pos.menu",
  orders: "hilib-pos.orders",
  customers: "hilib-pos.customers",
  inventory: "hilib-pos.inventory",
  settings: "hilib-pos.settings",
  expenses: "hilib-pos.expenses",
  users: "hilib-pos.users",
};
