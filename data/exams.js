import { test1 } from "./tests/test-1.constants.js";
import { test2 } from "./tests/test-2.constants.js";
import { test3 } from "./tests/test-3.constants.js";
import { test4 } from "./tests/test-4.constants.js";

export const skills = ["Listening", "Reading", "Writing", "Speaking"];
export const durations = {
  Listening: 30,
  Reading: 60,
  Writing: 60,
  Speaking: 14,
};
export const tests = [test1, test2, test3, test4];

export function getExam(test, skill) {
  return tests[test - 1][skill];
}

const normalize = (v) =>
  (v || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[-–]/g, " ")
    .replace(/^£/, "");
export function grade(exam, answers, q) {
  const pair = exam.pairs?.find((n) => q === n || q === n + 1);
  const actual = normalize(answers[q]);
  if (!actual) return false;
  if (pair) {
    const valid = [exam.answers[pair - 1], exam.answers[pair]].map(normalize);
    return (
      valid.includes(actual) &&
      (q === pair || normalize(answers[pair]) !== actual)
    );
  }
  return exam.answers[q - 1].split("/").some((v) => normalize(v) === actual);
}
export function band(score, skill) {
  const thresholds =
    skill === "Listening"
      ? [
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
          [10, 4],
          [8, 3.5],
          [6, 3],
          [4, 2.5],
          [2, 2],
          [1, 1],
        ]
      : [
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
        ];
  return thresholds.find(([min]) => score >= min)?.[1] || 0;
}
