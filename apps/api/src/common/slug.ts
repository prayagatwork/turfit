export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function shortCode(length = 6) {
  return Math.random().toString(36).slice(2, 2 + length).toUpperCase();
}

