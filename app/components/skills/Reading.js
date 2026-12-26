"use client";
import { useState } from "react";
import { BookOpen } from "lucide-react";
import { QuestionSet } from "../ui/Questions";
import { SourceText } from "../ui/SourceText";
export default function Reading({
  part,
  section,
  sourcePanel,
  answerPanel,
  answered,
  ...questionProps
}) {
  const [highlights, setHighlights] = useState({});
  return (
    <div className="exam-body reading-body">
      <section className="exam-pane source-pane" ref={sourcePanel}>
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">READING PASSAGE {section + 1}</span>
            <h2>{part.title}</h2>
          </div>
          <span className="page-chip">
            <BookOpen size={15} /> Passage {section + 1}
          </span>
        </div>
        <p className="passage-instruction">
          You should spend about 20 minutes on Questions {part.range[0]}–
          {part.range[1]}, which are based on the passage below.
        </p>
        <SourceText
          key={section}
          blocks={part.passage}
          highlightable
          highlights={highlights[section] || {}}
          onHighlights={(value) =>
            setHighlights((old) => ({ ...old, [section]: value }))
          }
        />
      </section>
      <section className="exam-pane answer-pane" ref={answerPanel}>
        <div className="pane-title">
          <div>
            <span className="eyebrow plain">READING QUESTIONS</span>
            <h2>
              Questions {part.range[0]}–{part.range[1]}
            </h2>
          </div>
          <span className="page-chip">{answered}/40 answered</span>
        </div>
        <QuestionSet groups={part.groups} {...questionProps} />
      </section>
    </div>
  );
}
