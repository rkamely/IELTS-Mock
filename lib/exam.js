export { skills, durations } from "./exam-rules.js";

const MONTH =
  /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/i;
const spelling = (value) =>
  String(value ?? "")
    .normalize("NFC")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[’‘]/g, "'")
    .replace(/[‐‑‒–—]/g, "-");
const choices = (value) =>
  Array.isArray(value) ? value : String(value ?? "").split("/");
export const hasAnswer = (value) => spelling(value).length > 0;
function asNumber(value) {
  const text = spelling(value);
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text)) return null;
  return Number(text.replaceAll(",", ""));
}
function asDate(value) {
  const m = spelling(value).match(/^(\d{1,2})[./-](\d{1,2})$/);
  if (!m) return null;
  const day = Number(m[1]),
    month = Number(m[2]);
  return day >= 1 && day <= 31 && month >= 1 && month <= 12
    ? `${day}/${month}`
    : null;
}
export function acceptedAnswers(exam, q) {
  return choices(exam.answers[q - 1]);
}
export function correctAnswerText(exam, q) {
  return acceptedAnswers(exam, q).join(" / ");
}
export function grade(exam, answers, q) {
  const actual = spelling(answers[q]);
  if (!actual) return false;
  const pair = exam.pairs?.find((n) => q === n || q === n + 1);
  if (pair) {
    const valid = [exam.answers[pair - 1], exam.answers[pair]].map(spelling);
    return (
      valid.includes(actual) &&
      (q === pair || spelling(answers[pair]) !== actual)
    );
  }
  const options = acceptedAnswers(exam, q).map(spelling);
  if (options.includes(actual)) return true;
  // Allow equivalent numeral/date notation only when the supplied answer key permits numbers.
  // Do not discard spelling, accents, word boundaries, or extra words in text answers.
  if (options.some((v) => MONTH.test(v))) {
    const value = asDate(actual);
    return value !== null && options.some((v) => asDate(v) === value);
  }
  const number = asNumber(actual);
  return number !== null && options.some((v) => asNumber(v) === number);
}
// Approximate conversions: official IELTS raw-to-band boundaries vary by test version.
export const estimatedBands = {
  Listening: [
    [39, 9],
    [37, 8.5],
    [35, 8],
    [32, 7.5],
    [30, 7],
    [26, 6.5],
    [23, 6],
    [18, 5.5],
    [16, 5],
    [13, 4.5],
    [11, 4],
    [8, 3.5],
    [6, 3],
    [4, 2.5],
    [2, 2],
    [1, 1],
  ],
  Reading: [
    [39, 9],
    [37, 8.5],
    [35, 8],
    [33, 7.5],
    [30, 7],
    [27, 6.5],
    [23, 6],
    [19, 5.5],
    [15, 5],
    [13, 4.5],
    [10, 4],
    [8, 3.5],
    [6, 3],
    [4, 2.5],
    [2, 2],
    [1, 1],
  ],
};
export function band(score, skill, thresholds = estimatedBands[skill]) {
  return thresholds?.find(([min]) => score >= min)?.[1] ?? 0;
}
export function scoreExam(exam, answers, skill) {
  const total = exam.answers.length;
  const correct = exam.answers.filter((_, i) =>
    grade(exam, answers, i + 1),
  ).length;
  const answered = exam.answers.filter((_, i) =>
    hasAnswer(answers[i + 1]),
  ).length;
  return {
    total,
    correct,
    answered,
    incorrect: answered - correct,
    unanswered: total - answered,
    band: band(correct, skill, exam.bandThresholds),
  };
}
export function roundBand(score) {
  return Math.round(score * 2) / 2;
}
export function criteriaAverage(criteria) {
  if (
    !Array.isArray(criteria) ||
    criteria.length !== 4 ||
    criteria.some(
      (v) =>
        v === "" ||
        v == null ||
        !Number.isFinite(Number(v)) ||
        Number(v) < 0 ||
        Number(v) > 9,
    )
  )
    return null;
  return criteria.reduce((sum, v) => sum + Number(v), 0) / 4;
}
export function writingBand(task1, task2) {
  const a = criteriaAverage(task1),
    b = criteriaAverage(task2);
  return a === null || b === null ? null : roundBand((a + 2 * b) / 3);
}
export function speakingBand(criteria) {
  const value = criteriaAverage(criteria);
  return value === null ? null : roundBand(value);
}
export function overallBand(values) {
  const scores = [
    values.Listening,
    values.Reading,
    values.Writing,
    values.Speaking,
  ];
  return scores.some((v) => v == null || !Number.isFinite(v) || v < 0 || v > 9)
    ? null
    : roundBand(scores.reduce((sum, v) => sum + v, 0) / 4);
}
