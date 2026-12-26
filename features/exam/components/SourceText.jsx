"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui";
import { Highlighter, Eraser } from "lucide-react";

function MarkedText({ text, ranges }) {
  if (!ranges?.length) return text;
  const pieces = [];
  let cursor = 0;
  const sorted = ranges.slice().sort((a, b) => a.start - b.start);
  for (const r of sorted) {
    if (r.start > cursor) pieces.push(text.slice(cursor, r.start));
    const start = Math.max(cursor, r.start);
    if (r.end > start) {
      pieces.push(
        <mark key={`${start}-${r.end}`}>{text.slice(start, r.end)}</mark>,
      );
      cursor = r.end;
    }
  }
  if (cursor < text.length) pieces.push(text.slice(cursor));
  return pieces;
}
export function SourceText({
  blocks,
  focusedQuestion = null,
  highlightable = false,
  highlights = {},
  onHighlights,
}) {
  const [selection, setSelection] = useState(null);
  const root = useRef(null);
  function readSelection() {
    if (!highlightable) return;
    const s = window.getSelection();
    if (!s || s.isCollapsed) {
      setSelection(null);
      return;
    }
    const r = s.getRangeAt(0);
    const node =
      r.startContainer.nodeType === 1
        ? r.startContainer
        : r.startContainer.parentElement;
    const end =
      r.endContainer.nodeType === 1
        ? r.endContainer
        : r.endContainer.parentElement;
    const p = node.closest("[data-paragraph]");
    if (
      !p ||
      p !== end.closest("[data-paragraph]") ||
      !root.current?.contains(p)
    ) {
      setSelection(null);
      return;
    }
    const prefix = document.createRange();
    prefix.selectNodeContents(p);
    prefix.setEnd(r.startContainer, r.startOffset);
    const start = prefix.toString().length;
    setSelection({
      index: Number(p.dataset.paragraph),
      start,
      end: start + r.toString().length,
    });
  }
  function highlight() {
    if (!selection) return;
    const { index, start, end } = selection;
    onHighlights({
      ...highlights,
      [index]: [...(highlights[index] || []), { start, end }],
    });
    window.getSelection()?.removeAllRanges();
    setSelection(null);
  }
  return (
    <div
      className="source-text"
      ref={root}
      onMouseUp={readSelection}
      onKeyUp={(e) => {
        if (e.shiftKey) readSelection();
      }}
    >
      {highlightable && (
        <div className="highlight-toolbar">
          <Button
            type="button"
            variant="secondary"
            disabled={!selection}
            onMouseDown={(e) => e.preventDefault()}
            onClick={highlight}
          >
            <Highlighter size={15} /> Highlight selection
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={!Object.keys(highlights).length}
            onClick={() => onHighlights({})}
          >
            <Eraser size={15} /> Clear highlights
          </Button>
        </div>
      )}
      {blocks.map((b, i) => {
        const focused =
          focusedQuestion && b.questions?.includes(focusedQuestion);
        return (
          <div
            key={i}
            className={`${focused ? "source-evidence" : ""} ${b.footnote ? "source-footnote" : ""}`}
            data-evidence={focused ? focusedQuestion : undefined}
          >
            {focused && (
              <span className="evidence-badge">Question {focusedQuestion}</span>
            )}
            {b.speaker && <b className="speaker-name">{b.speaker}</b>}
            <p data-paragraph={i}>
              <MarkedText
                text={b.text}
                ranges={
                  focused && b.evidence?.[focusedQuestion]
                    ? [
                        {
                          start: b.evidence[focusedQuestion][0],
                          end: b.evidence[focusedQuestion][1],
                        },
                      ]
                    : highlights[i]
                }
              />
            </p>
          </div>
        );
      })}
    </div>
  );
}
