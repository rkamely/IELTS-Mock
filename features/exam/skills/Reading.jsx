"use client";
import { useState } from "react";
import { Badge } from "@/components/ui";
import { BookOpen } from "lucide-react";
import { QuestionSet } from "@/features/exam/components/Questions";
import { SourceText } from "@/features/exam/components/SourceText";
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
          <Badge className="page-chip">
            <BookOpen size={15} /> Passage {section + 1}
          </Badge>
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
          <Badge className="page-chip">{answered}/40 answered</Badge>
        </div>
        <QuestionSet groups={part.groups} {...questionProps} />
      </section>
    </div>
  );
}
