import { getTest, legacyBookId } from "../data/books/index.js";
import { PRACTICE_MODE } from "./exam-rules.js";

export const HISTORY_KEY = "bandroom-history";

export function normalizeAttempt(attempt) {
  const bookId = attempt.bookId || legacyBookId;
  const testId = attempt.testId ?? attempt.test;
  return {
    ...attempt,
    bookId,
    testId,
    timingMode: attempt.timingMode || PRACTICE_MODE,
  };
}

export function readHistory(storage) {
  try {
    const stored = JSON.parse(storage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(stored)
      ? stored
          .filter((attempt) => attempt && typeof attempt === "object")
          .map(normalizeAttempt)
      : [];
  } catch {
    return [];
  }
}

export function isAvailableAttempt(attempt) {
  return Boolean(getTest(attempt.bookId, attempt.testId));
}

export function saveHistory(storage, attempts) {
  try {
    storage.setItem(HISTORY_KEY, JSON.stringify(attempts));
  } catch {
    // The current in-memory session remains available if browser storage is full or disabled.
  }
}
