"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, ChevronRight, X } from "lucide-react";
import { getExam, grade, band } from "../../data/exams";
import { evidenceFor } from "../../data/evidence";
import tracks from "../../data/audio.json";
import { Logo, SkillIcon, Sheet, Sheets, pad, wordCount } from "./shared";
export default function Review({ result, onExit }) {
  const [skill, setSkill] = useState(result.sequence[0]),
    [question, setQuestion] = useState(1),
    [task, setTask] = useState(0),
    [showSource, setShowSource] = useState("evidence"),
    [onlyWrong, setOnlyWrong] = useState(false);
  const reviewScroll = useRef(null);
  const exam = getExam(result.test, skill),
    answers = result.results[skill].answers || {},
    objective = !!exam.answers,
    score = objective
      ? exam.answers.filter((_, i) => grade(exam, answers, i + 1)).length
      : 0;
  const part = objective
    ? exam.sections.find(
        (p) => question >= p.range[0] && question <= p.range[1],
      )
    : exam.sections[task];
  const focus = objective ? evidenceFor(result.test, skill, question) : null;
  const sourcePages =
    skill === "Listening"
      ? part.source
      : skill === "Reading"
        ? part.passage
        : skill === "Writing"
          ? part.source
          : part.pages;
  useEffect(() => {
    const pane = reviewScroll.current;
    if (!pane) return;
    pane.scrollTo({ top: 0 });
    if (showSource === "evidence" && focus) {
      const t = setTimeout(() => {
        const box = pane.querySelector(".evidence-highlight");
        if (box) {
          const rect = box.getBoundingClientRect(),
            parent = pane.getBoundingClientRect();
          pane.scrollTo({
            top: rect.top - parent.top + pane.scrollTop - 160,
            behavior: "smooth",
          });
        }
      }, 120);
      return () => clearTimeout(t);
    }
  }, [question, skill, task, showSource]);
  function selectSkill(s) {
    setSkill(s);
    setQuestion(1);
    setTask(0);
    setOnlyWrong(false);
    setShowSource("evidence");
  }
  return (
    <div className="review-layout">
      <header className="exam-header">
        <Logo />
        <div className="exam-title">
          <span>Cambridge 21 · Test {result.test}</span>
          <b>Practice review</b>
        </div>
        <button className="secondary" onClick={onExit}>
          <ArrowLeft size={17} /> Practice library
        </button>
      </header>
      <main className="review-main">
        <div className="review-hero">
          <div>
            <div className="eyebrow">
              <span /> SESSION COMPLETE
            </div>
            <h1>
              Review your practice<span className="accent">.</span>
            </h1>
            <p>
              Explore your answers and find the evidence behind each question.
            </p>
          </div>
          <span className="review-success">
            <CheckCircle2 size={30} /> Completed
          </span>
        </div>
        <div className="review-skill-tabs">
          {result.sequence.map((s) => (
            <button
              key={s}
              onClick={() => selectSkill(s)}
              className={s === skill ? "active" : ""}
            >
              <SkillIcon skill={s} />
              {s}
            </button>
          ))}
        </div>
        {objective ? (
          <>
            <div className="result-stats">
              <div>
                <small>Correct answers</small>
                <strong>
                  {score}
                  <span>/40</span>
                </strong>
              </div>
              <div>
                <small>Estimated band</small>
                <strong>{band(score, skill).toFixed(1)}</strong>
              </div>
              <div>
                <small>Accuracy</small>
                <strong>
                  {Math.round((score / 40) * 100)}
                  <span>%</span>
                </strong>
              </div>
              <div>
                <small>Unanswered</small>
                <strong>
                  {40 - Object.values(answers).filter((v) => v.trim()).length}
                </strong>
              </div>
            </div>
            <div className="review-grid">
              <section className="review-questions">
                <div className="review-card-header">
                  <h2>Answer review</h2>
                  <label>
                    <input
                      type="checkbox"
                      checked={onlyWrong}
                      onChange={(e) => setOnlyWrong(e.target.checked)}
                    />{" "}
                    Incorrect only
                  </label>
                </div>
                <div className="review-list">
                  {exam.answers.map((correct, i) => {
                    const q = i + 1,
                      ok = grade(exam, answers, q);
                    return (
                      (!onlyWrong || !ok) && (
                        <button
                          key={q}
                          onClick={() => setQuestion(q)}
                          className={`review-row ${question === q ? "selected" : ""}`}
                        >
                          <span
                            className={`status-circle ${ok ? "ok" : "wrong"}`}
                          >
                            {ok ? <Check size={15} /> : <X size={15} />}
                          </span>
                          <b>{pad(q)}</b>
                          <div>
                            <small>Your answer</small>
                            <span>{answers[q] || "—"}</span>
                          </div>
                          <div>
                            <small>Answer key</small>
                            <span>{correct}</span>
                          </div>
                          <ChevronRight size={16} />
                        </button>
                      )
                    );
                  })}
                </div>
              </section>
              <section className="review-source">
                <div className="review-card-header">
                  <div>
                    <h2>Question {question}</h2>
                    <p>
                      {part.title} ·{" "}
                      {focus ? `Book page ${focus.page - 2}` : ""}
                    </p>
                  </div>
                  <span
                    className={`verdict ${grade(exam, answers, question) ? "ok" : "wrong"}`}
                  >
                    {grade(exam, answers, question)
                      ? "Correct"
                      : "Review needed"}
                  </span>
                </div>
                <div className="review-source-tabs">
                  <button
                    className={showSource === "evidence" ? "active" : ""}
                    onClick={() => setShowSource("evidence")}
                  >
                    Answer location
                  </button>
                  <button
                    className={showSource === "full" ? "active" : ""}
                    onClick={() => setShowSource("full")}
                  >
                    {skill === "Listening" ? "Full script" : "Full passage"}
                  </button>
                </div>
                <div className="source-document" ref={reviewScroll}>
                  {showSource === "evidence" && focus ? (
                    <>
                      <p className="evidence-note">
                        {exam.answers[question - 1] === "NOT GIVEN"
                          ? "This is the related passage area. The requested detail is not stated."
                          : "The highlighted area contains the relevant evidence. Read the surrounding lines for context."}
                      </p>
                      <Sheet page={focus.page} focus={focus} />
                    </>
                  ) : (
                    <Sheets pages={sourcePages} />
                  )}{" "}
                  {skill === "Listening" && (
                    <div className="replay">
                      <h3>Replay {part.title}</h3>
                      {tracks[result.test - 1]
                        .filter(
                          (t) => t.part === exam.sections.indexOf(part) + 1,
                        )
                        .map((t, i) => (
                          <div key={t.file}>
                            <small>Recording {i + 1}</small>
                            <audio
                              controls
                              preload="none"
                              src={`/audio/${t.file}`}
                            />
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </section>
            </div>
          </>
        ) : (
          <>
            <div className="review-skill-tabs task-tabs">
              {exam.sections.map((s, i) => (
                <button
                  key={i}
                  className={task === i ? "active" : ""}
                  onClick={() => setTask(i)}
                >
                  {s.title}
                </button>
              ))}
            </div>
            <div className="review-grid writing-review">
              <section className="review-questions">
                <div className="review-card-header">
                  <h2>Your {skill === "Writing" ? "response" : "practice"}</h2>
                  {skill === "Writing" && (
                    <span>{wordCount(answers[task])} words</span>
                  )}
                </div>
                <div className="response-text">
                  {answers[task] || "No response submitted."}
                </div>
                {skill === "Speaking" &&
                  result.results[skill].recordings?.[task] && (
                    <audio
                      controls
                      src={result.results[skill].recordings[task]}
                    />
                  )}
                <Sheets pages={part.pages} />
              </section>
              <section className="review-source">
                <div className="review-card-header">
                  <h2>
                    {skill === "Writing"
                      ? "Cambridge sample answer"
                      : "Self-assessment"}
                  </h2>
                </div>
                {skill === "Writing" ? (
                  <>
                    <p className="evidence-note">
                      Compare your work with the candidate response and examiner
                      comments from the end of the book.
                    </p>
                    <Sheets pages={sourcePages} />
                  </>
                ) : (
                  <div className="self-assess">
                    <h3>Reflect on your response</h3>
                    {[
                      "Fluency and coherence",
                      "Lexical resource",
                      "Grammatical range and accuracy",
                      "Pronunciation",
                    ].map((s) => (
                      <label key={s}>
                        <input type="checkbox" /> {s}
                      </label>
                    ))}
                    <p>
                      Speaking practice is self-assessed. Recordings are
                      available during this review session.
                    </p>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
