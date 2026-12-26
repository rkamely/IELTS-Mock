"use client";
import { useState } from "react";
import { Clock, Mic, Square, ChevronRight } from "lucide-react";
import { Button, Textarea, Badge } from "@/components/ui";
import { duration } from "@/lib/format";
import { SPEAKING_PHASES } from "@/lib/exam-rules";

export function SpeakingPrompt({ part }) {
  return <div className="speaking-prompt">{part.prompt}</div>;
}

// The books supply example examiner questions, not a live interviewer. Show one question at a time.
function interviewQuestions(prompt, section) {
  if (section === 0) {
    const content = prompt.split("EXAMPLE").at(-1);
    return content
      .split("•")
      .slice(1)
      .map((text) => text.replace(/\s+/g, " ").trim());
  }
  if (section === 2) {
    const topics = prompt.split("Example questions:").slice(1);
    return topics.flatMap((topic) => {
      const lines = topic.trim().split("\n");
      const questions = [];
      let current = "";
      for (const line of lines) {
        current += (current ? " " : "") + line.trim();
        if (current.endsWith("?")) {
          questions.push(current);
          current = "";
        }
      }
      return questions;
    });
  }
  return [];
}
function GuidedPrompt({ part, section, phase, onNext, index }) {
  const questions = interviewQuestions(part.prompt, section);
  if (phase === "followup")
    return (
      <div className="speaking-prompt">
        <Badge variant="brand">Simulated follow-up</Badge>
        <h3 className="my-4">
          What is the main reason you chose this example?
        </h3>
        <p>Give a brief answer before moving on to the discussion.</p>
      </div>
    );
  if (section === 1 || !questions.length) return <SpeakingPrompt part={part} />;
  // The text remains user-provided; the interface reveals each examiner prompt separately.
  const question = questions[Math.min(index, questions.length - 1)];
  return (
    <div className="speaking-prompt">
      <Badge>
        Question {index + 1} of {questions.length}
      </Badge>
      <h3 className="my-5 leading-relaxed">{question}</h3>
      <Button
        variant="secondary"
        disabled={index >= questions.length - 1}
        onClick={onNext}
      >
        Next question <ChevronRight size={17} />
      </Button>
    </div>
  );
}
export default function Speaking({
  part,
  section,
  strict,
  sourcePanel,
  answerPanel,
  answers,
  onAnswer,
  recording,
  recordStop,
  startRecording,
  recordError,
  recordings,
  requesting,
  speakingPhase,
  setSpeakingPhase,
  phaseRemaining,
}) {
  const [question, setQuestion] = useState(0);
  const phase = SPEAKING_PHASES.find((p) => p.id === speakingPhase);
  const prep = speakingPhase === "prepare" && section === 1;
  return (
    <div className="exam-body speaking-body">
      <section className="exam-pane source-pane" ref={sourcePanel}>
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">SPEAKING PROMPTS</span>
            <h2>{part.title}</h2>
          </div>
        </div>
        {strict ? (
          <GuidedPrompt
            part={part}
            section={section}
            phase={speakingPhase}
            index={question}
            onNext={() => setQuestion((i) => i + 1)}
          />
        ) : (
          <SpeakingPrompt part={part} />
        )}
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
                "Answer each question naturally. Aim for 4–5 minutes.",
                "Take 1 minute to prepare, then speak for up to 2 minutes.",
                "Discuss the questions in more detail. Aim for 4–5 minutes.",
              ][section]
            }
          </p>
          {(strict || section === 1) && (
            <div className="phase-timer">
              <Clock size={18} />
              <span>
                {strict
                  ? phase?.label
                  : prep
                    ? "Preparation"
                    : speakingPhase === "talk"
                      ? "Speaking"
                      : "Time complete"}
              </span>
              <b>{duration(phaseRemaining)}</b>
              {!strict && prep && (
                <Button
                  variant="secondary"
                  onClick={() => setSpeakingPhase("talk")}
                >
                  Start speaking
                </Button>
              )}
            </div>
          )}
          {strict && prep ? (
            <p>
              Use this minute to prepare notes. The speaking timer starts
              automatically.
            </p>
          ) : (
            <Button
              disabled={requesting}
              onClick={recording ? recordStop : startRecording}
            >
              {recording ? (
                <>
                  <Square size={18} /> Stop recording
                </>
              ) : (
                <>
                  <Mic size={18} />{" "}
                  {requesting ? "Opening microphone…" : "Start recording"}
                </>
              )}
            </Button>
          )}
          {recordError && <p className="error">{recordError}</p>}
          {!strict && recordings[section] && (
            <audio controls src={recordings[section]} />
          )}{" "}
          {(!strict || prep) && (
            <Textarea
              value={answers[section] || ""}
              onChange={(e) => onAnswer(section, e.target.value)}
              placeholder="Preparation notes"
              aria-label="Speaking notes"
            />
          )}
          {strict && (
            <p className="text-xs text-muted">
              Guided speaking simulation. A trained examiner is required for an
              official score.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
