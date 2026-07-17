export function slugify(text) {
  return (text ?? "")
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function generateId(name) {
  const base = slugify(name) || "item";
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base}-${suffix}`;
}

/**
 * Produces the next sequential ORD-#### id given the current list of
 * order ids, so numbers stay human-readable instead of random slugs.
 */
export function nextSequentialId(prefix, existingIds, start = 1000) {
  const nums = existingIds
    .map((id) => Number((id || "").replace(new RegExp(`^${prefix}-?`), "")))
    .filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : start;
  return `${prefix}-${max + 1}`;
}
