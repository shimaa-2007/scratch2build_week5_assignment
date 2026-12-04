/**
 * Scratch2Build — Week 5 Assignment #5
 * File: js/storageManager.js
 *
 * INSTRUCTIONS:
 * Implement all 7 functions below using window.localStorage, JSON.stringify(),
 * JSON.parse(), and defensive try / catch blocks.
 *
 * Storage Key: "s2b_w5_activity_records"
 *
 * Record Schema:
 * {
 *   id: string,        // e.g., "rec_1733150000000"
 *   title: string,     // non-empty trimmed string
 *   category: string,  // non-empty trimmed string
 *   status: string,    // "open" | "in_progress" | "completed"
 *   createdAt: string  // ISO timestamp: new Date().toISOString()
 * }
 */

const STORAGE_KEY = "s2b_w5_activity_records";
const ALLOWED_STATUSES = ["open", "in_progress", "completed"];

/**
 * 1. Read and parse all records from localStorage safely.
 * - If key does not exist (null), return [].
 * - Wrap JSON.parse() in try/catch; if corrupted or not an Array, return [].
 */
function getAllItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * 2. Create a new activity record, prepend or append it, and persist to localStorage.
 * - Validate that title and category are non-empty strings (throw Error if invalid).
 * - Generate a unique string id (e.g., `rec_${Date.now()}`) and ISO createdAt timestamp.
 * - Save updated array via JSON.stringify() and return the newly created record object.
 */
function createItem({ title, category, status = "open" } = {}) {
  if (typeof title !== "string" || title.trim() === "") {
    throw new Error("Title must be a non-empty string.");
  }
  if (typeof category !== "string" || category.trim() === "") {
    throw new Error("Category must be a non-empty string.");
  }

  const validStatus = ALLOWED_STATUSES.includes(status) ? status : "open";

  const newItem = {
    id: `rec_${Date.now()}`,
    title: title.trim(),
    category: category.trim(),
    status: validStatus,
    createdAt: new Date().toISOString(),
  };

  const items = getAllItems();
  items.push(newItem);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

  return newItem;
}

/**
 * 3. Find and return a single record matching `id`, or `null` if not found.
 */
function getItemById(id) {
  const items = getAllItems();
  return items.find((item) => item.id === id) || null;
}

/**
 * 4. Update an existing record by `id` with fields from `updates` (e.g., { title, category, status }).
 * - If id is not found, return null.
 * - Merge updates without overwriting `id` or `createdAt`, save to localStorage, and return updated record.
 */
function updateItem(id, updates = {}) {
  const items = getAllItems();
  const index = items.findIndex((item) => item.id === id);

  if (index === -1) return null;

  const updatedItem = { ...items[index] };

  if (typeof updates.title === "string" && updates.title.trim() !== "") {
    updatedItem.title = updates.title.trim();
  }
  if (typeof updates.category === "string" && updates.category.trim() !== "") {
    updatedItem.category = updates.category.trim();
  }
  if (typeof updates.status === "string" && updates.status.trim() !== "") {
    const status = updates.status.trim();
    if (!ALLOWED_STATUSES.includes(status)) {
      throw new Error("Status must be open, in_progress, or completed.");
    }
    updatedItem.status = status;
  }

  items[index] = updatedItem;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

  return updatedItem;
}

/**
 * 5. Delete a record by `id`.
 * - Persist the filtered array to localStorage.
 * - Return true if a record was removed, or false if id was not found.
 */
function deleteItem(id) {
  const items = getAllItems();
  const filtered = items.filter((item) => item.id !== id);

  if (filtered.length === items.length) return false;

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

/**
 * 6. Return a formatted (pretty-printed) JSON string of all stored records.
 */
function exportJSON() {
  // TODO: Return JSON.stringify(getAllItems(), null, 2)
  return JSON.stringify(getAllItems(), null, 2);
}

/**
 * 7. Parse `rawJsonString` and safely replace stored records ONLY IF valid.
 * - Must parse inside try/catch.
 * - Parsed value MUST be an Array where every element is a non-null object
 *   with non-empty string `id`, `title`, and `category` fields.
 * - If invalid, throw an Error WITHOUT modifying existing localStorage data!
 * - If valid, save to localStorage and return the imported array.
 */
function importJSON(rawJsonString) {
  let parsed;
  try {
    parsed = JSON.parse(rawJsonString);
  } catch {
    throw new Error("Invalid JSON format.");
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Imported JSON must be a non-empty array.");
  }

  const isValid = parsed.every(
    (item) =>
      item !== null &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      typeof item.id === "string" &&
      item.id.trim() !== "" &&
      typeof item.title === "string" &&
      item.title.trim() !== "" &&
      typeof item.category === "string" &&
      item.category.trim() !== ""
  );

  if (!isValid) {
    throw new Error("Each item must be an object with non-empty string id, title, and category.");
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  return parsed;
}
