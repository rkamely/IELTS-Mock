// Computer-delivered IELTS Academic timing policy. Speaking is a guided self-practice simulation.
export const EXAM_MODE = "exam";
export const PRACTICE_MODE = "practice";
export const LISTENING_CHECK_SECONDS = 120;
export const SPEAKING_PHASES = [
  { id: "interview", section: 0, seconds: 300, label: "Part 1 · Interview" },
  { id: "prepare", section: 1, seconds: 60, label: "Part 2 · Preparation" },
  { id: "talk", section: 1, seconds: 120, label: "Part 2 · Long turn" },
  { id: "followup", section: 1, seconds: 60, label: "Part 2 · Follow-up" },
  { id: "discussion", section: 2, seconds: 300, label: "Part 3 · Discussion" },
];
export const SPEAKING_SECONDS = SPEAKING_PHASES.reduce(
  (sum, p) => sum + p.seconds,
  0,
);
export const skills = ["Listening", "Reading", "Writing", "Speaking"];
export const durations = {
  Listening: 30,
  Reading: 60,
  Writing: 60,
  Speaking: SPEAKING_SECONDS / 60,
};

// A supplied paper-test recording may include its closing instructions and answer-transfer pause.
// A reviewed examEnd timestamp preserves the spoken content and lets the computer simulation
// supply its own two-minute check. Full recordings remain available for review.
export function playbackSeconds(track) {
  return track.examEnd ?? track.duration;
}
export function listeningSeconds(tracks) {
  return tracks.reduce(
    (sum, track) => sum + playbackSeconds(track),
    LISTENING_CHECK_SECONDS,
  );
}
export function listeningRemaining(tracks, index, position = 0) {
  const current = tracks[index];
  return Math.ceil(
    LISTENING_CHECK_SECONDS +
      (current ? Math.max(0, playbackSeconds(current) - position) : 0) +
      tracks.slice(index + 1).reduce((sum, t) => sum + playbackSeconds(t), 0),
  );
}
export function secondsRemaining(deadline, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
export function speakingPhaseAt(elapsedMs) {
  const elapsed = Math.max(0, elapsedMs) / 1000;
  let end = 0;
  for (const phase of SPEAKING_PHASES) {
    end += phase.seconds;
    if (elapsed < end) return { ...phase, remaining: Math.ceil(end - elapsed) };
  }
  return { id: "done", section: 2, remaining: 0, label: "Speaking complete" };
}
export function canFinishEarly(timingMode) {
  return timingMode === PRACTICE_MODE;
}
export function skillSeconds(exam, skill) {
  return skill === "Listening"
    ? Math.ceil(listeningSeconds(exam.tracks))
    : durations[skill] * 60;
}
export function testDurationLabel(test, skill = "All skills") {
  const seconds =
    skill === "All skills"
      ? skills.reduce((sum, s) => sum + skillSeconds(test[s], s), 0)
      : skillSeconds(test[skill], skill);
  const minutes = Math.ceil(seconds / 60);
  return minutes >= 60 && skill === "All skills"
    ? `~ ${Math.floor(minutes / 60)}h ${minutes % 60}m`
    : `${skill === "Listening" ? "~ " : ""}${minutes} min`;
}
