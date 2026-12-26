import assert from "node:assert/strict";
import { books } from "../data/books/index.js";
import {
  grade,
  scoreExam,
  band,
  writingBand,
  speakingBand,
  overallBand,
} from "../lib/exam.js";
import {
  EXAM_MODE,
  PRACTICE_MODE,
  canFinishEarly,
  listeningSeconds,
  listeningRemaining,
  secondsRemaining,
  speakingPhaseAt,
  SPEAKING_SECONDS,
} from "../lib/exam-rules.js";

const exam = {
  answers: ["colour/color", "B", "D", "12 May / 12.5", "1,200", "well-being"],
  pairs: [2],
};
assert.equal(grade(exam, { 1: " COLOR " }, 1), true);
assert.equal(grade(exam, { 1: "the color" }, 1), false);
assert.equal(grade(exam, { 2: "D", 3: "B" }, 2), true);
assert.equal(grade(exam, { 2: "D", 3: "D" }, 3), false);
assert.equal(grade(exam, { 4: "12/05" }, 4), true);
assert.equal(grade(exam, { 5: "1200" }, 5), true);
assert.equal(grade(exam, { 6: "well being" }, 6), false);
assert.deepEqual(scoreExam(exam, { 1: "color", 2: "D", 3: "D" }, "Listening"), {
  total: 6,
  correct: 2,
  answered: 3,
  incorrect: 1,
  unanswered: 3,
  band: 2,
});
assert.equal(band(30, "Listening"), 7);
assert.equal(band(30, "Reading"), 7);
assert.equal(writingBand([6, 6, 6, 6], [8, 8, 8, 8]), 7.5);
assert.equal(writingBand([6, 6, 6, 6], [8, 8, "", 8]), null);
assert.equal(speakingBand([7, 7, 6, 7]), 7);
assert.equal(
  overallBand({ Listening: 7, Reading: 7, Writing: 6, Speaking: 7 }),
  7,
);
assert.equal(overallBand({ Listening: 7, Reading: 7 }), null);
assert.equal(canFinishEarly(EXAM_MODE), false);
assert.equal(canFinishEarly(PRACTICE_MODE), true);
assert.equal(secondsRemaining(1000, 999), 1);
assert.equal(secondsRemaining(1000, 1000), 0);
assert.equal(SPEAKING_SECONDS, 840);
for (const [seconds, phase] of [
  [0, "interview"],
  [300, "prepare"],
  [360, "talk"],
  [480, "followup"],
  [540, "discussion"],
  [840, "done"],
]) {
  assert.equal(speakingPhaseAt(seconds * 1000).id, phase);
}
for (const book of books)
  for (const test of book.tests) {
    const tracks = test.Listening.tracks;
    for (const [index, track] of tracks.entries()) {
      if (track.examEnd != null) {
        assert.equal(index, tracks.length - 1);
        assert.ok(track.examEnd > 0 && track.examEnd < track.duration);
      }
    }
    assert.equal(
      listeningRemaining(tracks, 0),
      Math.ceil(listeningSeconds(tracks)),
    );
    const last = tracks.at(-1);
    assert.equal(
      listeningRemaining(
        tracks,
        tracks.length - 1,
        last.examEnd ?? last.duration,
      ),
      120,
    );
  }
console.log("Exam logic validated: timing, playback, scoring and assessment.");
