"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import {
  durations,
  EXAM_MODE,
  LISTENING_CHECK_SECONDS,
  canFinishEarly,
  skillSeconds,
  secondsRemaining,
  speakingPhaseAt,
} from "@/lib/exam-rules";
import { hasAnswer } from "@/lib/exam";
import { getBook, getExam } from "@/data/books";
import { Button, Modal, Badge } from "@/components/ui";
import { Logo, SkillIcon } from "@/components/branding/shared";
import { duration } from "@/lib/format";
import Listening, { ListeningAudio } from "./skills/Listening";
import Reading from "./skills/Reading";
import Writing from "./skills/Writing";
import Speaking from "./skills/Speaking";
import { useListeningPlayback } from "./hooks/useListeningPlayback";
import { useSpeakingRecorder } from "./hooks/useSpeakingRecorder";

export default function Exam({
  bookId,
  testId,
  skill,
  sequence,
  index,
  timingMode = EXAM_MODE,
  onFinish,
  onExit,
}) {
  const book = getBook(bookId),
    exam = getExam(bookId, testId, skill),
    isObjective = !!exam.answers,
    listen = skill === "Listening",
    speaking = skill === "Speaking",
    strict = !canFinishEarly(timingMode);
  const tracks = exam.tracks || [];
  const [section, setSection] = useState(0),
    [answers, setAnswers] = useState({}),
    [flags, setFlags] = useState([]),
    [remaining, setRemaining] = useState(skillSeconds(exam, skill)),
    [confirm, setConfirm] = useState(false),
    [exitConfirm, setExitConfirm] = useState(false),
    [speakingPhase, setSpeakingPhase] = useState(
      strict ? "interview" : "prepare",
    ),
    [phaseRemaining, setPhaseRemaining] = useState(strict ? 300 : 60),
    [submitting, setSubmitting] = useState(false);
  const startAt = useRef(Date.now()),
    deadline = useRef(
      listen ? null : startAt.current + durations[skill] * 60000,
    ),
    finishRef = useRef(false),
    answersRef = useRef(answers),
    sectionRef = useRef(section),
    phaseRef = useRef(speakingPhase),
    answerPanel = useRef(null),
    sourcePanel = useRef(null);
  answersRef.current = answers;
  sectionRef.current = section;
  phaseRef.current = speakingPhase;
  const recorder = useSpeakingRecorder();
  const playback = useListeningPlayback({
    enabled: listen,
    tracks,
    onRemaining: setRemaining,
    onPartChange: (s) => setSection(s),
    onCheckingStart: () => {
      deadline.current = Date.now() + LISTENING_CHECK_SECONDS * 1000;
      setRemaining(LISTENING_CHECK_SECONDS);
    },
  });
  const part = exam.sections[section],
    range = part.range;
  const answered = Object.values(answers).filter(hasAnswer).length;

  function finish(reason = "time") {
    if (finishRef.current || (reason === "manual" && strict)) return;
    finishRef.current = true;
    setSubmitting(true);
    playback.stop();
    const response = { ...answersRef.current };
    const actualSeconds = Math.max(
      0,
      Math.round((Date.now() - startAt.current) / 1000),
    );
    const complete = (recordings) =>
      onFinish(skill, response, recordings, {
        reason,
        elapsedSeconds: actualSeconds,
      });
    if (speaking) recorder.stop().then(complete);
    else complete({});
  }
  function updateStrictSpeaking(now) {
    const phase = speakingPhaseAt(now - startAt.current);
    if (phase.id === "done") return;
    setPhaseRemaining(phase.remaining);
    if (phase.id !== phaseRef.current) {
      if (phase.section !== sectionRef.current) recorder.stop();
      phaseRef.current = phase.id;
      setSpeakingPhase(phase.id);
      if (phase.section !== sectionRef.current) {
        sectionRef.current = phase.section;
        setSection(phase.section);
      }
    }
  }
  useEffect(() => {
    const tick = () => {
      if (finishRef.current || deadline.current === null) return;
      const now = Date.now(),
        left = secondsRemaining(deadline.current, now);
      setRemaining(left);
      if (left === 0) {
        finish("time");
        return;
      }
      if (speaking && strict) updateStrictSpeaking(now);
    };
    const id = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [strict, skill]);
  useEffect(() => {
    if (!speaking || strict || section !== 1 || speakingPhase === "done")
      return;
    const end = Date.now() + (speakingPhase === "prepare" ? 60 : 120) * 1000;
    setPhaseRemaining(secondsRemaining(end));
    const id = setInterval(() => {
      const left = secondsRemaining(end);
      setPhaseRemaining(left);
      if (left === 0) {
        clearInterval(id);
        setSpeakingPhase((p) => (p === "prepare" ? "talk" : "done"));
      }
    }, 200);
    return () => clearInterval(id);
  }, [speaking, strict, section, speakingPhase]);
  useEffect(() => {
    function protect(e) {
      if (!finishRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", protect);
    return () => window.removeEventListener("beforeunload", protect);
  }, []);
  useEffect(() => {
    answerPanel.current?.scrollTo({ top: 0 });
    sourcePanel.current?.scrollTo({ top: 0 });
  }, [section]);
  function canAnswer() {
    if (finishRef.current) return false;
    if (deadline.current !== null && Date.now() >= deadline.current) {
      finish("time");
      return false;
    }
    return true;
  }
  function go(s) {
    if (
      !canAnswer() ||
      s < 0 ||
      s >= exam.sections.length ||
      (strict && speaking && s !== section)
    )
      return;
    if (s !== section) {
      if (speaking) recorder.stop();
      if (s === 1 && !strict) setSpeakingPhase("prepare");
    }
    sectionRef.current = s;
    setSection(s);
  }
  function jump(q) {
    const s = exam.sections.findIndex(
      (p) => q >= p.range[0] && q <= p.range[1],
    );
    go(s);
    setTimeout(() => {
      document
        .getElementById(`question-${q}`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
      document.getElementById(`answer-${q}`)?.focus({ preventScroll: true });
    }, 60);
  }
  function nextPage() {
    if (section < exam.sections.length - 1) go(section + 1);
    else if (!strict) setConfirm(true);
  }
  function previousPage() {
    if (section > 0) go(section - 1);
  }
  function setValue(q, value) {
    if (!canAnswer()) return;
    const next = { ...answersRef.current, [q]: value };
    answersRef.current = next;
    setAnswers(next);
  }
  function setMulti(first, last, values) {
    if (!canAnswer()) return;
    const next = { ...answersRef.current };
    for (let q = first; q <= last; q++) next[q] = values[q - first] || "";
    answersRef.current = next;
    setAnswers(next);
  }
  function toggleFlag(q) {
    if (canAnswer())
      setFlags((old) =>
        old.includes(q) ? old.filter((n) => n !== q) : [...old, q],
      );
  }
  function startRecording() {
    const s = section;
    if (!canAnswer() || (strict && speakingPhase === "prepare")) return;
    recorder.start(
      s,
      () =>
        !finishRef.current &&
        sectionRef.current === s &&
        (!strict || phaseRef.current !== "prepare"),
    );
  }
  function leave() {
    if (finishRef.current) return;
    finishRef.current = true;
    playback.stop();
    recorder.stop();
    onExit();
  }
  const recording = recorder.recording;
  const recordStop = recorder.stop;
  return (
    <div className="exam-layout">
      <header className="exam-header">
        <Logo />
        <div className="exam-title">
          <span>
            {book.shortTitle} · Test {testId}
          </span>
          <b>
            <SkillIcon skill={skill} />
            {skill}
          </b>
        </div>
        <div className="exam-header-actions">
          <div
            className={`timer ${remaining <= 300 ? "urgent" : remaining <= 600 ? "warning" : ""}`}
          >
            <Clock size={20} />
            <span>{duration(remaining)}</span>
            <small>remaining</small>
          </div>
          <Button
            variant="secondary"
            disabled={submitting}
            onClick={() => setExitConfirm(true)}
          >
            Exit
          </Button>
          {strict ? (
            <Badge variant="brand" className="exam-timed-badge">
              Automatic submission
            </Badge>
          ) : (
            <Button disabled={submitting} onClick={() => setConfirm(true)}>
              Finish {skill} <ArrowRight size={16} />
            </Button>
          )}
        </div>
      </header>
      <div className="exam-progress">
        {sequence.map((s, i) => (
          <div
            className={i === index ? "current" : i < index ? "done" : ""}
            key={s}
          >
            {i < index ? <Check size={14} /> : <span>{i + 1}</span>}
            {s}
          </div>
        ))}
      </div>
      {listen && <ListeningAudio bookId={bookId} {...playback} />}
      <div className="section-tabs">
        {exam.sections.map((s, i) => (
          <button
            key={i}
            className={i === section ? "active" : ""}
            disabled={strict && speaking && i !== section}
            aria-current={i === section ? "step" : undefined}
            onClick={() => go(i)}
          >
            {skill === "Reading" ? `Passage ${i + 1}` : s.title}
            {isObjective && (
              <small>
                {s.range[0]}–{s.range[1]}
              </small>
            )}
          </button>
        ))}
      </div>
      {skill === "Listening" && (
        <Listening
          part={part}
          answerPanel={answerPanel}
          answered={answered}
          answers={answers}
          flags={flags}
          onAnswer={setValue}
          onMulti={setMulti}
          onFlag={toggleFlag}
        />
      )}
      {skill === "Reading" && (
        <Reading
          part={part}
          section={section}
          sourcePanel={sourcePanel}
          answerPanel={answerPanel}
          answered={answered}
          answers={answers}
          flags={flags}
          onAnswer={setValue}
          onMulti={setMulti}
          onFlag={toggleFlag}
        />
      )}
      {skill === "Writing" && (
        <Writing
          part={part}
          section={section}
          sourcePanel={sourcePanel}
          answerPanel={answerPanel}
          answers={answers}
          onAnswer={setValue}
        />
      )}
      {speaking && (
        <Speaking
          key={section}
          strict={strict}
          part={part}
          section={section}
          sourcePanel={sourcePanel}
          answerPanel={answerPanel}
          answers={answers}
          onAnswer={setValue}
          recording={recording}
          recordStop={recordStop}
          startRecording={startRecording}
          recordError={recorder.recordError}
          recordings={recorder.recordings}
          requesting={recorder.requesting}
          speakingPhase={speakingPhase}
          setSpeakingPhase={setSpeakingPhase}
          phaseRemaining={phaseRemaining}
        />
      )}
      <footer className="exam-footer">
        <div className="question-nav">
          {isObjective
            ? Array.from({ length: 40 }, (_, i) => i + 1).map((q) => (
                <button
                  key={q}
                  className={`${range[0] <= q && q <= range[1] ? "in-part" : ""} ${answers[q] ? "answered" : ""} ${flags.includes(q) ? "flagged" : ""}`}
                  onClick={() => jump(q)}
                >
                  {q}
                </button>
              ))
            : exam.sections.map((_, i) => (
                <button
                  key={i}
                  className={section === i ? "in-part" : ""}
                  disabled={strict && speaking && section !== i}
                  onClick={() => go(i)}
                >
                  {i + 1}
                </button>
              ))}
        </div>
        <div className="page-nav">
          <Button
            variant="secondary"
            size="icon"
            disabled={section === 0 || (strict && speaking)}
            onClick={previousPage}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>
          <Button
            disabled={
              strict && (speaking || section === exam.sections.length - 1)
            }
            onClick={() => {
              if (recording) recordStop();
              nextPage();
            }}
          >
            Next <ChevronRight size={18} />
          </Button>
        </div>
      </footer>
      {(confirm || exitConfirm) && (
        <Modal
          title={exitConfirm ? "Leave this attempt?" : `Finish ${skill}?`}
          closeOnBackdrop={false}
          onClose={() => {
            setConfirm(false);
            setExitConfirm(false);
          }}
          className="confirm-modal"
        >
          <h2>{exitConfirm ? "Leave this attempt?" : `Finish ${skill}?`}</h2>
          <p>
            {exitConfirm
              ? "Your active attempt will be discarded."
              : isObjective
                ? `You answered ${answered} of 40 questions. ${index < sequence.length - 1 ? "The next skill will begin immediately." : "Your results will be ready to review."}`
                : index < sequence.length - 1
                  ? "The next skill will begin immediately."
                  : "Your completed work will be ready to review."}
          </p>
          <div className="confirm-actions">
            <Button
              variant="secondary"
              onClick={() => {
                setConfirm(false);
                setExitConfirm(false);
              }}
            >
              Continue practice
            </Button>
            <Button onClick={exitConfirm ? leave : () => finish("manual")}>
              {exitConfirm ? "Leave attempt" : "Submit section"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
