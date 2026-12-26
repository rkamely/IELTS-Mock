"use client";
import { Clock, Mic, Square } from "lucide-react";
import { duration } from "../shared";
export function SpeakingPrompt({ part }) {
  return <div className="speaking-prompt">{part.prompt}</div>;
}
export default function Speaking({
  part,
  section,
  sourcePanel,
  answerPanel,
  answers,
  onAnswer,
  recording,
  recordStop,
  startRecording,
  recordError,
  recordings,
  speakingPhase,
  setSpeakingPhase,
  phaseRemaining,
}) {
  return (
    <div className="exam-body speaking-body">
      <section className="exam-pane source-pane" ref={sourcePanel}>
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">SPEAKING PROMPTS</span>
            <h2>{part.title}</h2>
          </div>
        </div>
        <SpeakingPrompt part={part} />
      </section>
      <section className="exam-pane answer-pane" ref={answerPanel}>
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">PRACTICE RESPONSE</span>
            <h2>{part.title}</h2>
          </div>
        </div>
        <div className="speaking-box">
          <div className="speaking-orb">
            <Mic size={42} />
          </div>
          <h3>
            {
              [
                "Introduction & interview",
                "Individual long turn",
                "Discussion",
              ][section]
            }
          </h3>
          <p>
            {
              [
                "Respond to the Part 1 questions naturally. Aim for 4–5 minutes.",
                "Take 1 minute to prepare, then speak for up to 2 minutes.",
                "Discuss the Part 3 questions in more detail. Aim for 4–5 minutes.",
              ][section]
            }
          </p>
          {section === 1 && (
            <div className="phase-timer">
              <Clock size={18} />
              <span>
                {speakingPhase === "prepare"
                  ? "Preparation"
                  : speakingPhase === "talk"
                    ? "Speaking"
                    : "Time complete"}
              </span>
              <b>{duration(phaseRemaining)}</b>
              {speakingPhase === "prepare" && (
                <button
                  className="secondary"
                  onClick={() => setSpeakingPhase("talk")}
                >
                  Start speaking
                </button>
              )}
            </div>
          )}
          <button
            className="primary"
            onClick={recording ? recordStop : startRecording}
          >
            {recording ? (
              <>
                <Square size={18} /> Stop recording
              </>
            ) : (
              <>
                <Mic size={18} /> Start recording
              </>
            )}
          </button>
          {recordError && <p className="error">{recordError}</p>}
          {recordings[section] && <audio controls src={recordings[section]} />}
          <textarea
            value={answers[section] || ""}
            onChange={(e) => onAnswer(section, e.target.value)}
            placeholder="Optional preparation notes"
            aria-label="Speaking notes"
          />
        </div>
      </section>
    </div>
  );
}
