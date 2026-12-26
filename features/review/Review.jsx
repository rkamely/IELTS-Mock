"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, ChevronRight, X } from "lucide-react";
import { grade, band } from "@/lib/exam";
import { getBook, getExam, getAudioUrl } from "@/data/books";
import { Button, Checkbox, Card } from "@/components/ui";
import { Logo, SkillIcon } from "@/components/branding/shared";
import { pad, wordCount } from "@/lib/format";
import { SourceText } from "@/features/exam/components/SourceText";
import { WritingPrompt } from "@/features/exam/skills/Writing";
import { SpeakingPrompt } from "@/features/exam/skills/Speaking";
export default function Review({ result, onExit }) {
  const [skill, setSkill] = useState(result.sequence[0]),
    [question, setQuestion] = useState(1),
    [task, setTask] = useState(0),
    [showSource, setShowSource] = useState("evidence"),
    [onlyWrong, setOnlyWrong] = useState(false);
  const reviewScroll = useRef(null);
  const book = getBook(result.bookId),
    exam = getExam(result.bookId, result.testId, skill),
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
  const sourceBlocks =
    skill === "Listening"
      ? part.transcript
      : skill === "Reading"
        ? part.passage
        : [];
  const focus =
    objective &&
    sourceBlocks.some((block) => block.questions?.includes(question));
  const group = objective
    ? part.groups.find((g) => question >= g.range[0] && question <= g.range[1])
    : null;
  const detail = group?.questions?.find((q) => q.number === question);
  const questionText =
    detail?.text ||
    group?.prompt ||
    group?.body?.find((line) => line.includes(`{${question}}`)) ||
    group?.rows
      ?.flat()
      .find((cell) => String(cell).includes(`{${question}}`)) ||
    group?.title;
  const options = detail?.options || group?.options || [];
  const label = (value) => {
    const option = options.find((o) => o.value === value);
    return option && option.text !== value
      ? `${value} · ${option.text}`
      : value;
  };
  const pair = objective
    ? exam.pairs?.find((n) => question === n || question === n + 1)
    : null;
  const correctText = objective
    ? pair
      ? [exam.answers[pair - 1], exam.answers[pair]].map(label).join(" / ")
      : label(exam.answers[question - 1])
    : "";
  useEffect(() => {
    const pane = reviewScroll.current;
    if (!pane) return;
    pane.scrollTo({ top: 0 });
    if (showSource === "evidence" && focus) {
      const t = setTimeout(() => {
        const box = pane.querySelector("[data-evidence]");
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
          <span>
            {book.shortTitle} · Test {result.testId}
          </span>
          <b>Practice review</b>
        </div>
        <Button variant="secondary" onClick={onExit}>
          <ArrowLeft size={17} /> Practice library
        </Button>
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
              <Card as="section" className="review-questions">
                <div className="review-card-header">
                  <h2>Answer review</h2>
                  <label>
                    <Checkbox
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
                    const pairStart = exam.pairs?.find(
                      (n) => q === n || q === n + 1,
                    );
                    const expected = pairStart
                      ? `${exam.answers[pairStart - 1]} / ${exam.answers[pairStart]}`
                      : correct;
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
                            <span>{expected}</span>
                          </div>
                          <ChevronRight size={16} />
                        </button>
                      )
                    );
                  })}
                </div>
              </Card>
              <Card as="section" className="review-source">
                <div className="review-card-header">
                  <div>
                    <h2>Question {question}</h2>
                    <p>{part.title}</p>
                  </div>
                  <span
                    className={`verdict ${grade(exam, answers, question) ? "ok" : "wrong"}`}
                  >
                    {grade(exam, answers, question)
                      ? "Correct"
                      : "Review needed"}
                  </span>
                </div>
                <div className="review-question-detail">
                  <p>
                    {questionText
                      ?.replace(/\{\d+\}/g, "________")
                      .replace(/^• /, "")}
                  </p>
                  <div>
                    <span>Your answer</span>
                    <b>{label(answers[question]) || "Unanswered"}</b>
                  </div>
                  <div>
                    <span>Answer key {pair ? "(either order)" : ""}</span>
                    <b>{correctText}</b>
                  </div>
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
                  {showSource === "evidence" && (
                    <p className="evidence-note">
                      {exam.answers[question - 1] === "NOT GIVEN"
                        ? "The highlighted text is the related context. The requested detail is not stated."
                        : "The highlighted passage or script contains the relevant answer context."}
                    </p>
                  )}
                  <SourceText
                    blocks={sourceBlocks}
                    focusedQuestion={
                      showSource === "evidence" ? question : null
                    }
                  />
                  {skill === "Listening" && (
                    <div className="replay">
                      <h3>Replay {part.title}</h3>
                      {exam.tracks
                        .filter(
                          (t) => t.part === exam.sections.indexOf(part) + 1,
                        )
                        .map((t, i) => (
                          <div key={t.file}>
                            <small>Recording {i + 1}</small>
                            <audio
                              controls
                              preload="none"
                              src={getAudioUrl(result.bookId, t)}
                            />
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </Card>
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
              <Card as="section" className="review-questions">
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
                {skill === "Writing" ? (
                  <WritingPrompt part={part} />
                ) : (
                  <SpeakingPrompt part={part} />
                )}
              </Card>
              <Card as="section" className="review-source">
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
                    <div className="sample-text">
                      <span className="sample-band">
                        Candidate band {part.sample.band}
                      </span>
                      <h3>Candidate response</h3>
                      {part.sample.answer.map((text, i) => (
                        <p key={i}>{text}</p>
                      ))}
                      <h3>Examiner comments</h3>
                      {part.sample.examiner.map((text, i) => (
                        <p key={i}>{text}</p>
                      ))}
                      {part.sample.overview.length > 0 && (
                        <>
                          <h3>Example overview</h3>
                          {part.sample.overview.map((text, i) => (
                            <p key={i}>{text}</p>
                          ))}
                        </>
                      )}
                    </div>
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
                        <Checkbox /> {s}
                      </label>
                    ))}
                    <p>
                      Speaking practice is self-assessed. Recordings are
                      available during this review session.
                    </p>
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
