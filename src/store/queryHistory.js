/**
 * Simple in-memory array to store request/response histories.
 */
const history = [];

/**
 * Maximum bounds before we drop old records.
 */
const MAX_HISTORY = 100;

/**
 * Records a new query transaction in the store.
 * Generates an ID, timestamps the entry, and forces the array size.
 */
function addToHistory(entry) {
  // Add a unique id
  const id = String(Date.now()) + Math.random().toString(36).slice(2);
  // Add current timestamp
  const generatedAt = new Date().toISOString();

  const record = {
    id,
    ...entry,
    generatedAt
  };

  // Push to the front of the array (newest first)
  history.unshift(record);

  // If we bypass the strict max history limit, drop the oldest entry
  if (history.length > MAX_HISTORY) {
    history.pop();
  }
}

/**
 * Retrieves the entire history array cleanly as a shallow copy.
 */
function getHistory() {
  return [...history];
}

/**
 * Aggregates statistics about the history array.
 * Note: Since history drops after 100, these stats reflect the recent sliding window.
 */
function getStats() {
  const totalQueries = history.length;
  // Make a set out of contexts to quickly gauge uniqueness
  const uniqueContexts = new Set(history.map((h) => h.context)).size;
  // Get time from the top of the array if it exists.
  const lastQueried = history[0]?.generatedAt || null;

  return { totalQueries, uniqueContexts, lastQueried };
}

module.exports = {
  addToHistory,
  getHistory,
  getStats
};
