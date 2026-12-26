import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { tests, skills, grade } from "../data/exams.js";

const range = ([first, last]) =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i);
const expectedSections = { Listening: 4, Reading: 3, Writing: 2, Speaking: 3 };
let objectiveCount = 0;

for (const test of tests) {
  for (const skill of skills) {
    const exam = test[skill];
    const context = `Test ${test.id} / ${skill}`;
    assert.equal(exam.sections.length, expectedSections[skill], context);
    if (!exam.answers) {
      for (const section of exam.sections) {
        assert.ok(
          section.prompt?.trim(),
          `${context} ${section.title}: missing prompt`,
        );
        if (skill === "Writing") {
          assert.ok(
            section.sample?.band &&
              section.sample.answer.length &&
              section.sample.examiner.length,
            `${context} ${section.title}: missing sample`,
          );
        }
      }
      continue;
    }
    assert.equal(exam.answers.length, 40, context);
    const numbers = [];
    const pairs = [];
    for (const section of exam.sections) {
      const sectionNumbers = [];
      const source =
        skill === "Listening" ? section.transcript : section.passage;
      assert.ok(
        source.length && source.every((block) => block.text.trim()),
        `${context}: source text missing`,
      );
      for (const group of section.groups) {
        const groupNumbers = group.questions
          ? group.questions.map((q) => q.number)
          : group.type === "multi"
            ? range(group.range)
            : [
                ...JSON.stringify(group.body || group.rows).matchAll(
                  /\{(\d+)\}/g,
                ),
              ].map((m) => Number(m[1]));
        assert.deepEqual(
          groupNumbers.slice().sort((a, b) => a - b),
          range(group.range),
          `${context}: incomplete ${group.range}`,
        );
        if (group.type === "multi") pairs.push(group.range[0]);
        for (const number of groupNumbers) {
          const options =
            group.questions?.find((q) => q.number === number)?.options ||
            group.options;
          if (options)
            assert.ok(
              options.some((o) => o.value === exam.answers[number - 1]),
              `${context} Q${number}: answer missing from options`,
            );
          assert.ok(
            source.some((b) => b.questions.includes(number)),
            `${context} Q${number}: no answer evidence`,
          );
          for (const block of source.filter((b) => b.evidence?.[number])) {
            const [start, end] = block.evidence[number];
            assert.ok(
              start >= 0 && end > start && end <= block.text.length,
              `${context} Q${number}: invalid evidence range`,
            );
          }
        }
        sectionNumbers.push(...groupNumbers);
      }
      assert.deepEqual(
        sectionNumbers.slice().sort((a, b) => a - b),
        range(section.range),
        `${context}: section coverage`,
      );
      numbers.push(...sectionNumbers);
    }
    assert.deepEqual(
      numbers.slice().sort((a, b) => a - b),
      range([1, 40]),
      `${context}: incomplete test`,
    );
    assert.deepEqual(pairs, exam.pairs, `${context}: multiple-answer groups`);
    const correct = Object.fromEntries(
      exam.answers.map((answer, i) => [i + 1, answer.split("/")[0]]),
    );
    for (const pair of pairs)
      [correct[pair], correct[pair + 1]] = [correct[pair + 1], correct[pair]];
    assert.ok(
      exam.answers.every((_, i) => grade(exam, correct, i + 1)),
      `${context}: grading regression`,
    );
    objectiveCount += numbers.length;
    if (skill === "Listening") {
      assert.equal(
        new Set(exam.tracks.map((t) => t.part)).size,
        4,
        `${context}: audio parts`,
      );
      assert.ok(
        exam.tracks.every(
          (t) =>
            existsSync(new URL(`../public/audio/${t.file}`, import.meta.url)) &&
            t.duration > 0,
        ),
        `${context}: missing audio`,
      );
    }
  }
}
assert.equal(tests.length, 4);
assert.equal(objectiveCount, 320);
console.log(
  `Validated ${objectiveCount} interactive questions across ${tests.length} tests, evidence, scores, samples and audio.`,
);
