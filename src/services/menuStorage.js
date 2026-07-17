const STORAGE_KEY = "hilib-pos.menu";

/**
 * Reads the saved menu (categories + items) from localStorage.
 * Returns null if nothing is saved yet or the saved data is corrupt,
 * so the caller can fall back to the seed menu.
 */
export function loadMenu() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed?.categories) || !Array.isArray(parsed?.items)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Persists the full menu (categories + items) to localStorage.
 */
export function saveMenu(menu) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(menu));
  } catch (err) {
    console.error("Failed to save menu to localStorage", err);
  }
}

/**
 * Clears saved menu data so the app reseeds from the built-in menu
 * the next time it loads.
 */
export function resetMenu() {
  localStorage.removeItem(STORAGE_KEY);
}

export { STORAGE_KEY };
