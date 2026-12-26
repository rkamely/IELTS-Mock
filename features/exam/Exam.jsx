"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
} from "lucide-react";
import { durations } from "@/lib/exam";
import { getBook, getExam } from "@/data/books";
import { Button, Modal } from "@/components/ui";
import { Logo, SkillIcon } from "@/components/branding/shared";
import { duration } from "@/lib/format";
import Listening, { ListeningAudio } from "./skills/Listening";
import Reading from "./skills/Reading";
import Writing from "@/features/exam/skills/Writing";
import Speaking from "@/features/exam/skills/Speaking";
export default function Exam({
  bookId,
  testId,
  skill,
  sequence,
  index,
  onFinish,
  onExit,
}) {
  const book = getBook(bookId),
    exam = getExam(bookId, testId, skill),
    isObjective = !!exam.answers,
    listen = skill === "Listening",
    speaking = skill === "Speaking",
    tracks = exam.tracks || [];
  const [section, setSection] = useState(0),
    [answers, setAnswers] = useState({}),
    [flags, setFlags] = useState([]),
    [remaining, setRemaining] = useState(
      skill === "Listening"
        ? Math.ceil(tracks.reduce((sum, t) => sum + t.duration, 0) + 120)
        : durations[skill] * 60,
    ),
    [confirm, setConfirm] = useState(false),
    [exitConfirm, setExitConfirm] = useState(false),
    [trackIndex, setTrackIndex] = useState(0),
    [audioState, setAudioState] = useState("loading"),
    [checking, setChecking] = useState(false),
    [recording, setRecording] = useState(false),
    [recordings, setRecordings] = useState({}),
    [recordError, setRecordError] = useState(""),
    [speakingPhase, setSpeakingPhase] = useState("prepare"),
    [phaseRemaining, setPhaseRemaining] = useState(60);
  const audioRef = useRef(null),
    recorderRef = useRef(null),
    streamRef = useRef(null),
    answersRef = useRef(answers),
    recordingsRef = useRef(recordings),
    finishRef = useRef(false),
    deadline = useRef(Date.now() + durations[skill] * 60000),
    answerPanel = useRef(null),
    sourcePanel = useRef(null);
  answersRef.current = answers;
  recordingsRef.current = recordings;
  const track = tracks[trackIndex],
    part = exam.sections[section],
    range = part.range;
  const answered = Object.values(answers).filter((v) => v.trim()).length;
  useEffect(() => {
    if (!speaking || section !== 1 || speakingPhase === "done") return;
    const start = Date.now();
    const seconds = speakingPhase === "prepare" ? 60 : 120;
    setPhaseRemaining(seconds);
    const interval = setInterval(() => {
      const left = Math.max(
        0,
        seconds - Math.floor((Date.now() - start) / 1000),
      );
      setPhaseRemaining(left);
      if (left === 0) {
        clearInterval(interval);
        setSpeakingPhase((p) => (p === "prepare" ? "talk" : "done"));
      }
    }, 250);
    return () => clearInterval(interval);
  }, [speaking, section, speakingPhase]);
  const recordStop = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
  };
  function finish() {
    if (finishRef.current) return;
    finishRef.current = true;
    audioRef.current?.pause();
    if (recorderRef.current?.state === "recording") {
      const rec = recorderRef.current;
      rec.addEventListener(
        "stop",
        () => onFinish(skill, answersRef.current, recordingsRef.current),
        { once: true },
      );
      recordStop();
    } else onFinish(skill, answersRef.current, recordingsRef.current);
  }
  useEffect(() => {
    const id = setInterval(() => {
      if (listen && !checking) {
        const later = tracks
          .slice(trackIndex + 1)
          .reduce((sum, t) => sum + t.duration, 0);
        setRemaining(
          Math.max(
            0,
            Math.ceil(
              track.duration -
                (audioRef.current?.currentTime || 0) +
                later +
                120,
            ),
          ),
        );
        return;
      }
      const left = Math.max(
        0,
        Math.ceil((deadline.current - Date.now()) / 1000),
      );
      setRemaining(left);
      if (left === 0) finish();
    }, 250);
    return () => clearInterval(id);
  }, [checking, trackIndex]);
  useEffect(() => {
    if (!listen || checking) return;
    const audio = audioRef.current;
    setAudioState("loading");
    audio
      .play()
      .then(() => setAudioState("playing"))
      .catch(() => setAudioState("blocked"));
  }, [trackIndex, checking]);
  useEffect(
    () => () => {
      audioRef.current?.pause();
      recordStop();
    },
    [],
  );
  useEffect(() => {
    answerPanel.current?.scrollTo({ top: 0 });
    sourcePanel.current?.scrollTo({ top: 0 });
  }, [section]);
  function go(s) {
    if (s !== section) {
      if (recording) recordStop();
      if (s === 1) setSpeakingPhase("prepare");
    }
    setSection(s);
  }
  function jump(q) {
    const s = exam.sections.findIndex(
      (p) => q >= p.range[0] && q <= p.range[1],
    );
    go(s);
    setTimeout(() => {
      const target = document.getElementById(`question-${q}`);
      target?.scrollIntoView({ block: "center", behavior: "smooth" });
      const control = document.getElementById(`answer-${q}`);
      control?.focus({ preventScroll: true });
    }, 60);
  }
  function nextPage() {
    if (section < exam.sections.length - 1) go(section + 1);
    else setConfirm(true);
  }
  function previousPage() {
    if (section > 0) go(section - 1);
  }
  function onAudioEnd() {
    if (trackIndex < tracks.length - 1) {
      const next = tracks[trackIndex + 1];
      if (next.part !== track.part) go(next.part - 1);
      setTrackIndex(trackIndex + 1);
    } else {
      setChecking(true);
      setAudioState("complete");
      deadline.current = Date.now() + 120000;
      setRemaining(120);
    }
  }
  function setValue(q, value) {
    setAnswers((a) => ({ ...a, [q]: value }));
  }
  function setMulti(first, last, values) {
    setAnswers((old) => {
      const next = { ...old };
      for (let q = first; q <= last; q++) next[q] = values[q - first] || "";
      return next;
    });
  }
  function toggleFlag(q) {
    setFlags((old) =>
      old.includes(q) ? old.filter((n) => n !== q) : [...old, q],
    );
  }
  async function startRecording() {
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error("Microphone recording is unavailable in this browser.");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      const chunks = [];
      const s = section;
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const url = URL.createObjectURL(
          new Blob(chunks, { type: recorder.mimeType }),
        );
        const next = { ...recordingsRef.current, [s]: url };
        recordingsRef.current = next;
        setRecordings(next);
        setRecording(false);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      setRecording(true);
      setRecordError("");
    } catch (e) {
      setRecordError(e.message || "Microphone access was denied.");
    }
  }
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
          <div className={`timer ${remaining < 300 ? "urgent" : ""}`}>
            <Clock size={20} />
            <span>{duration(remaining)}</span>
            <small>remaining</small>
          </div>
          <Button variant="secondary" onClick={() => setExitConfirm(true)}>
            Exit
          </Button>
          <Button onClick={() => setConfirm(true)}>
            Finish {skill} <ArrowRight size={16} />
          </Button>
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
      {listen && (
        <ListeningAudio
          audioRef={audioRef}
          bookId={bookId}
          track={track}
          trackIndex={trackIndex}
          trackCount={tracks.length}
          checking={checking}
          audioState={audioState}
          setAudioState={setAudioState}
          onAudioEnd={onAudioEnd}
        />
      )}
      <div className="section-tabs">
        {exam.sections.map((s, i) => (
          <button
            key={i}
            className={i === section ? "active" : ""}
            onClick={() => {
              if (recording) recordStop();
              go(i);
            }}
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
          part={part}
          section={section}
          sourcePanel={sourcePanel}
          answerPanel={answerPanel}
          answers={answers}
          onAnswer={setValue}
          recording={recording}
          recordStop={recordStop}
          startRecording={startRecording}
          recordError={recordError}
          recordings={recordings}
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
            : exam.sections.map((s, i) => (
                <button
                  key={i}
                  className={section === i ? "in-part" : ""}
                  onClick={() => {
                    if (recording) recordStop();
                    go(i);
                  }}
                >
                  {i + 1}
                </button>
              ))}
        </div>
        <div className="page-nav">
          <Button
            variant="secondary"
            size="icon"
            disabled={section === 0}
            onClick={previousPage}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>
          <Button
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
            <Button
              onClick={
                exitConfirm
                  ? () => {
                      recordStop();
                      onExit();
                    }
                  : finish
              }
            >
              {exitConfirm ? "Leave attempt" : "Submit section"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
