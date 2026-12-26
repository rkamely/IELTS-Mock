import { cambridge20Academic } from "./cambridge-20-academic/index.js";
import { cambridge21Academic } from "./cambridge-21-academic/index.js";

// Register another book here to make it available in the practice library.
export const books = [cambridge21Academic, cambridge20Academic];
export const defaultBookId = cambridge21Academic.id;
export const legacyBookId = cambridge21Academic.id;

export function getBook(bookId) {
  return books.find((book) => book.id === bookId);
}

export function getTest(bookId, testId) {
  const book = getBook(bookId);
  return book?.tests.find((test) => test.id === testId);
}

export function getExam(bookId, testId, skill) {
  return getTest(bookId, testId)?.[skill];
}

export function getAudioUrl(bookId, track) {
  return `${getBook(bookId).audioDirectory}/${track.file}`;
}
