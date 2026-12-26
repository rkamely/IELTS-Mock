import { Activity, ArrowRight, Clock } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { SkillIcon } from "@/components/branding/shared";
import {
  skills,
  testDurationLabel,
  EXAM_MODE,
  PRACTICE_MODE,
} from "@/lib/exam-rules";
export function PracticeDialog({
  book,
  test,
  mode,
  onModeChange,
  timingMode,
  onTimingModeChange,
  onClose,
  onStart,
}) {
  return (
    <Modal
      title={`${book.title} · Practice Test ${test.id}`}
      onClose={onClose}
      showClose
    >
      <div className="eyebrow plain">
        {book.shortTitle.toUpperCase()} · {book.module.toUpperCase()}
      </div>
      <h2>Practice Test {test.id}</h2>
      <p>Choose your practice mode.</p>
      <button
        className={`mode-card full ${mode === "Full mock" ? "selected" : ""}`}
        onClick={() => onModeChange("Full mock")}
        aria-pressed={mode === "Full mock"}
      >
        <span className="mode-icon">
          <Activity />
        </span>
        <div>
          <b>Full mock test</b>
          <small>All four skills · {testDurationLabel(test)}</small>
        </div>
        <span className="radio" />
      </button>
      <div className="mode-grid">
        {skills.map((s) => (
          <button
            key={s}
            className={`mode-card ${mode === s ? "selected" : ""}`}
            onClick={() => onModeChange(s)}
            aria-pressed={mode === s}
          >
            <SkillIcon skill={s} />
            <div>
              <b>{s}</b>
              <small>{testDurationLabel(test, s)}</small>
            </div>
            <span className="radio" />
          </button>
        ))}
      </div>
      <div
        className="mb-3 grid gap-2 sm:grid-cols-2"
        role="group"
        aria-label="Timing mode"
      >
        <button
          type="button"
          className={`mode-card ${timingMode === EXAM_MODE ? "selected" : ""}`}
          aria-pressed={timingMode === EXAM_MODE}
          onClick={() => onTimingModeChange(EXAM_MODE)}
        >
          <div>
            <b>Exam conditions</b>
            <small>Auto-submit at time limit</small>
          </div>
          <span className="radio" />
        </button>
        <button
          type="button"
          className={`mode-card ${timingMode === PRACTICE_MODE ? "selected" : ""}`}
          aria-pressed={timingMode === PRACTICE_MODE}
          onClick={() => onTimingModeChange(PRACTICE_MODE)}
        >
          <div>
            <b>Flexible practice</b>
            <small>Finish a skill early</small>
          </div>
          <span className="radio" />
        </button>
      </div>
      <div className="note">
        <Clock size={17} />
        <span>
          {timingMode === EXAM_MODE
            ? "Listening, Reading and Writing progress automatically when time expires. Speaking is a guided simulation."
            : "All sections are timed, and you may submit early for practice. Speaking is self-practice."}
        </span>
      </div>
      <Button align="between" className="w-full" onClick={onStart}>
        Begin {mode === "Full mock" ? "full mock" : mode.toLowerCase()}{" "}
        <ArrowRight size={19} />
      </Button>
    </Modal>
  );
}
