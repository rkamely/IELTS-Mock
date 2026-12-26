"use client";
import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Flag,
  Mic,
  Play,
  Square,
  Volume2,
} from "lucide-react";
import { durations, getExam, optionsFor, pageRanges } from "../../data/exams";
import tracks from "../../data/audio.json";
import speakingPrompts from "../../data/speaking.json";
import { Logo, SkillIcon, Sheet, Sheets, duration, wordCount } from "./shared";
export default function Exam({
  test,
  skill,
  sequence,
  index,
  onFinish,
  onExit,
}) {
  const exam = getExam(test, skill),
    isObjective = !!exam.answers,
    listen = skill === "Listening",
    speaking = skill === "Speaking";
  const [section, setSection] = useState(0),
    [pageIndex, setPageIndex] = useState(0),
    [activeQuestion, setActiveQuestion] = useState(1),
    [answers, setAnswers] = useState({}),
    [flags, setFlags] = useState([]),
    [remaining, setRemaining] = useState(
      skill === "Listening"
        ? Math.ceil(
            tracks[test - 1].reduce((sum, t) => sum + t.duration, 0) + 120,
          )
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
  const track = tracks[test - 1][trackIndex],
    part = exam.sections[section],
    page = part.pages[pageIndex];
  const allPages = exam.sections.flatMap((p) => p.pages),
    range = isObjective
      ? pageRanges[skill][test - 1][allPages.indexOf(page)]
      : null;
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
        const later = tracks[test - 1]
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
    if (range)
      setActiveQuestion((q) => (q >= range[0] && q <= range[1] ? q : range[0]));
  }, [section, pageIndex]);
  function go(s, p = 0) {
    if (s !== section) {
      if (recording) recordStop();
      if (s === 1) setSpeakingPhase("prepare");
    }
    setSection(s);
    setPageIndex(p);
  }
  function jump(q) {
    setActiveQuestion(q);
    const s = exam.sections.findIndex(
      (p) => q >= p.range[0] && q <= p.range[1],
    );
    const p = exam.sections[s].pages.findIndex((n) => {
      const [a, b] = pageRanges[skill][test - 1][allPages.indexOf(n)];
      return q >= a && q <= b;
    });
    go(s, p);
    setTimeout(
      () =>
        document
          .getElementById(skill === "Reading" ? "quick-answer" : `answer-${q}`)
          ?.focus({ preventScroll: skill === "Reading" }),
      100,
    );
  }
  function nextPage() {
    if (pageIndex < part.pages.length - 1) setPageIndex(pageIndex + 1);
    else if (section < exam.sections.length - 1) go(section + 1);
    else setConfirm(true);
  }
  function previousPage() {
    if (pageIndex > 0) setPageIndex(pageIndex - 1);
    else if (section > 0)
      go(section - 1, exam.sections[section - 1].pages.length - 1);
  }
  function onAudioEnd() {
    if (trackIndex < tracks[test - 1].length - 1) {
      const next = tracks[test - 1][trackIndex + 1];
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
          <span>Cambridge 21 · Test {test}</span>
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
          <button className="secondary" onClick={() => setExitConfirm(true)}>
            Exit
          </button>
          <button className="primary" onClick={() => setConfirm(true)}>
            Finish {skill} <ArrowRight size={16} />
          </button>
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
        <div className="audio-strip">
          <div className="audio-playing">
            <span className="audio-symbol">
              <AudioLines size={22} />
            </span>
            <div>
              <b>
                {checking
                  ? "Answer checking time"
                  : `Listening · Part ${track.part}`}
              </b>
              <small>
                {checking
                  ? "Review your answers before time runs out."
                  : audioState === "playing"
                    ? "Audio is playing — listen carefully."
                    : audioState === "blocked"
                      ? "Click play to begin the recording."
                      : "Loading the recording…"}
              </small>
            </div>
          </div>
          {!checking && (
            <>
              <audio
                ref={audioRef}
                src={`/audio/${track.file}`}
                onEnded={onAudioEnd}
                onError={() => setAudioState("blocked")}
                preload="auto"
              />
              <label className="volume">
                <Volume2 size={18} />
                <input
                  aria-label="Volume"
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  defaultValue="1"
                  onChange={(e) => {
                    if (audioRef.current)
                      audioRef.current.volume = Number(e.target.value);
                  }}
                />
              </label>
              {audioState === "blocked" && (
                <button
                  className="primary small"
                  onClick={() =>
                    audioRef.current
                      .play()
                      .then(() => setAudioState("playing"))
                      .catch(() => setAudioState("blocked"))
                  }
                >
                  <Play size={16} /> Play audio
                </button>
              )}
            </>
          )}
          <span className="audio-count">
            {checking
              ? "2 minutes"
              : `Track ${trackIndex + 1} of ${tracks[test - 1].length}`}
          </span>
        </div>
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
      <div className="exam-body">
        <section className="exam-pane source-pane" ref={sourcePanel}>
          <div className="pane-title">
            <div>
              <span className="eyebrow plain">
                {skill === "Reading"
                  ? "READING PASSAGE"
                  : speaking
                    ? "SPEAKING PROMPTS"
                    : "QUESTION PAPER"}
              </span>
              <h2>{part.title}</h2>
            </div>
            <span className="page-chip">
              <FileText size={15} /> Cambridge 21
            </span>
          </div>
          {speaking ? (
            <div className="speaking-prompt">
              {speakingPrompts[test - 1][section]}
            </div>
          ) : (
            <Sheets pages={skill === "Reading" ? part.passage : [page]} />
          )}
        </section>
        <section className="exam-pane answer-pane" ref={answerPanel}>
          <div className="pane-title">
            <div>
              <span className="eyebrow plain">
                {isObjective
                  ? "YOUR ANSWERS"
                  : skill === "Writing"
                    ? "YOUR RESPONSE"
                    : "PRACTICE RESPONSE"}
              </span>
              <h2>
                {isObjective ? `Questions ${range[0]}–${range[1]}` : part.title}
              </h2>
            </div>
            {isObjective && (
              <span className="page-chip">{answered}/40 answered</span>
            )}
          </div>
          {isObjective && (
            <>
              {skill === "Reading" && (
                <>
                  <div className="quick-answer">
                    <label htmlFor="quick-q">Question</label>
                    <select
                      id="quick-q"
                      value={
                        activeQuestion >= range[0] && activeQuestion <= range[1]
                          ? activeQuestion
                          : range[0]
                      }
                      onChange={(e) =>
                        setActiveQuestion(Number(e.target.value))
                      }
                    >
                      {Array.from(
                        { length: range[1] - range[0] + 1 },
                        (_, i) => range[0] + i,
                      ).map((q) => (
                        <option key={q}>{q}</option>
                      ))}
                    </select>
                    {optionsFor(exam, activeQuestion) ? (
                      <select
                        id="quick-answer"
                        aria-label="Current question answer"
                        value={answers[activeQuestion] || ""}
                        onChange={(e) =>
                          setValue(activeQuestion, e.target.value)
                        }
                      >
                        <option value="">Select answer</option>
                        {optionsFor(exam, activeQuestion).map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id="quick-answer"
                        aria-label="Current question answer"
                        value={answers[activeQuestion] || ""}
                        onChange={(e) =>
                          setValue(activeQuestion, e.target.value)
                        }
                        placeholder="Type answer"
                        autoComplete="off"
                        spellCheck={false}
                      />
                    )}
                    <button
                      className="icon-button"
                      aria-label="Next question"
                      onClick={() =>
                        activeQuestion < range[1]
                          ? setActiveQuestion(activeQuestion + 1)
                          : nextPage()
                      }
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                  <Sheet page={page} />
                </>
              )}
              <div className="answer-list">
                {Array.from(
                  { length: range[1] - range[0] + 1 },
                  (_, i) => range[0] + i,
                ).map((q) => (
                  <div
                    className={`answer-row ${answers[q] ? "filled" : ""}`}
                    key={q}
                  >
                    <span className="q-num">{q}</span>
                    {optionsFor(exam, q) ? (
                      <select
                        id={`answer-${q}`}
                        value={answers[q] || ""}
                        onChange={(e) => setValue(q, e.target.value)}
                        aria-label={`Answer ${q}`}
                      >
                        <option value="">Select an answer</option>
                        {optionsFor(exam, q).map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`answer-${q}`}
                        value={answers[q] || ""}
                        onChange={(e) => setValue(q, e.target.value)}
                        placeholder="Type your answer"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck={false}
                        aria-label={`Answer ${q}`}
                      />
                    )}
                    <button
                      aria-label={`Flag question ${q}`}
                      title="Flag for review"
                      className={`flag-button ${flags.includes(q) ? "flagged" : ""}`}
                      onClick={() =>
                        setFlags((f) =>
                          f.includes(q) ? f.filter((n) => n !== q) : [...f, q],
                        )
                      }
                    >
                      <Flag size={17} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {skill === "Writing" && (
            <>
              <div className="writing-meta">
                <span>Minimum {part.minimum} words</span>
                <span>{wordCount(answers[section])} words</span>
              </div>
              <textarea
                className="essay"
                value={answers[section] || ""}
                onChange={(e) => setValue(section, e.target.value)}
                spellCheck={false}
                placeholder="Write your response here…"
                aria-label={`Writing task ${section + 1}`}
              />
            </>
          )}
          {speaking && (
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
              {recordings[section] && (
                <audio controls src={recordings[section]} />
              )}
              <textarea
                value={answers[section] || ""}
                onChange={(e) => setValue(section, e.target.value)}
                placeholder="Optional preparation notes"
                aria-label="Speaking notes"
              />
            </div>
          )}
        </section>
      </div>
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
          <button
            className="icon-button"
            disabled={section === 0 && pageIndex === 0}
            onClick={previousPage}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </button>
          <button
            className="primary"
            onClick={() => {
              if (recording) recordStop();
              nextPage();
            }}
          >
            Next <ChevronRight size={18} />
          </button>
        </div>
      </footer>
      {(confirm || exitConfirm) && (
        <div className="modal-backdrop">
          <div className="modal confirm-modal">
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
              <button
                className="secondary"
                onClick={() => {
                  setConfirm(false);
                  setExitConfirm(false);
                }}
              >
                Continue practice
              </button>
              <button
                className="primary"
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
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
