import { Activity, ArrowRight, Clock } from "lucide-react";
import { Button, Modal } from "@/components/ui";
import { SkillIcon } from "@/components/branding/shared";
import { skills, durations } from "@/lib/exam";
export function PracticeDialog({
  book,
  test,
  mode,
  onModeChange,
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
          <small>All four skills · approx. 2h 45m</small>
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
              <small>{durations[s]} min</small>
            </div>
            <span className="radio" />
          </button>
        ))}
      </div>
      <div className="note">
        <Clock size={17} /> Timed practice. Listening audio starts
        automatically. Speaking is self-practice.
      </div>
      <Button align="between" className="w-full" onClick={onStart}>
        Begin {mode === "Full mock" ? "full mock" : mode.toLowerCase()}{" "}
        <ArrowRight size={19} />
      </Button>
    </Modal>
  );
}
