"use client";
import { Visual } from "../ui/Visual";
import { wordCount } from "../shared";
export function WritingPrompt({ part }) {
  return (
    <article className="writing-prompt">
      <span className="page-chip">Suggested time: {part.minutes} minutes</span>
      <h3>{part.title}</h3>
      <div className="writing-topic">{part.prompt}</div>
      <p>{part.instructions}</p>
      <p className="word-target">Write at least {part.minimum} words.</p>
      <Visual visual={part.visual} />
    </article>
  );
}
export default function Writing({
  part,
  section,
  sourcePanel,
  answerPanel,
  answers,
  onAnswer,
}) {
  return (
    <div className="exam-body writing-body">
      <section className="exam-pane source-pane" ref={sourcePanel}>
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">WRITING PROMPT</span>
            <h2>{part.title}</h2>
          </div>
        </div>
        <WritingPrompt part={part} />
      </section>
      <section className="exam-pane answer-pane" ref={answerPanel}>
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">YOUR RESPONSE</span>
            <h2>{part.title}</h2>
          </div>
        </div>
        <div className="writing-meta">
          <span>Minimum {part.minimum} words</span>
          <span>{wordCount(answers[section])} words</span>
        </div>
        <textarea
          className="essay"
          value={answers[section] || ""}
          onChange={(e) => onAnswer(section, e.target.value)}
          spellCheck={false}
          placeholder="Write your response here…"
          aria-label={`Writing task ${section + 1}`}
        />
      </section>
    </div>
  );
}
