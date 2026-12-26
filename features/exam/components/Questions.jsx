"use client";
import { useState } from "react";
import { Input, Select, Radio, Checkbox } from "@/components/ui";
import { ArrowDown, Flag, GripVertical } from "lucide-react";
import { Visual } from "./Visual";

export function FlagButton({ number, flags, onFlag }) {
  return (
    <button
      type="button"
      className={`flag-button ${flags.includes(number) ? "flagged" : ""}`}
      aria-pressed={flags.includes(number)}
      aria-label={`Flag question ${number}`}
      title="Flag for review"
      onClick={() => onFlag(number)}
    >
      <Flag size={16} />
    </button>
  );
}
function QuestionNumber({ number, answered }) {
  return (
    <span className={`q-num ${answered ? "has-answer" : ""}`}>{number}</span>
  );
}
function InlineControl({ number, answers, onAnswer, flags, onFlag, options }) {
  return (
    <span className="inline-control" id={`question-${number}`}>
      <QuestionNumber number={number} answered={!!answers[number]} />
      {options ? (
        <Select
          size="compact"
          aria-label={`Answer ${number}`}
          id={`answer-${number}`}
          value={answers[number] || ""}
          onChange={(e) => onAnswer(number, e.target.value)}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }}
          onDrop={(e) => {
            e.preventDefault();
            const choice = e.dataTransfer.getData("text/plain");
            if (options.some((o) => o.value === choice))
              onAnswer(number, choice);
          }}
        >
          <option value="">Choose…</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.value} – {o.text}
            </option>
          ))}
        </Select>
      ) : (
        <Input
          size="compact"
          id={`answer-${number}`}
          aria-label={`Answer ${number}`}
          value={answers[number] || ""}
          onChange={(e) => onAnswer(number, e.target.value)}
          placeholder="Answer"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
      )}
      <FlagButton number={number} flags={flags} onFlag={onFlag} />
    </span>
  );
}
function InlineText({ text, ...props }) {
  return text.split(/(\{\d+\})/).map((part, i) => {
    const match = part.match(/^\{(\d+)\}$/);
    return match ? (
      <InlineControl key={i} number={Number(match[1])} {...props} />
    ) : (
      <span key={i}>{part}</span>
    );
  });
}
function OptionBank({ options }) {
  return (
    <div className="option-bank" aria-label="Available matching options">
      {options.map((o) => (
        <div
          key={o.value}
          className="option-token"
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", o.value);
            e.dataTransfer.effectAllowed = "copy";
          }}
        >
          <GripVertical size={14} />
          <b>{o.value}</b>
          <span>{o.text !== o.value ? o.text : ""}</span>
        </div>
      ))}
    </div>
  );
}
function RadioQuestion({ question, answers, onAnswer, flags, onFlag }) {
  const { number, text, options } = question;
  const compact = options.every((o) => o.value === o.text);
  return (
    <fieldset className="radio-question" id={`question-${number}`}>
      <legend>
        <QuestionNumber number={number} answered={!!answers[number]} />
        <span>{text}</span>
        <FlagButton number={number} flags={flags} onFlag={onFlag} />
      </legend>
      <div className={`radio-options ${compact ? "compact" : ""}`}>
        {options.map((o, i) => (
          <label
            className={`choice-label ${answers[number] === o.value ? "checked" : ""}`}
            key={o.value}
          >
            <Radio
              name={`answer-${number}`}
              id={i === 0 ? `answer-${number}` : undefined}
              checked={answers[number] === o.value}
              onChange={() => onAnswer(number, o.value)}
              value={o.value}
            />
            {!compact && <b>{o.value}.</b>}
            <span>{o.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
function MultiChoice({ group, answers, onMulti, flags, onFlag }) {
  const [a, b] = group.range;
  const values = Array.from(
    { length: b - a + 1 },
    (_, i) => answers[a + i],
  ).filter(Boolean);
  const max = b - a + 1;
  function toggle(value) {
    const next = values.includes(value)
      ? values.filter((v) => v !== value)
      : values.length < max
        ? [...values, value]
        : values;
    onMulti(a, b, next);
  }
  return (
    <fieldset className="multi-question" id={`question-${a}`}>
      <legend>
        <div className="multi-heading">
          {Array.from({ length: max }, (_, i) => (
            <span key={i} id={i === 0 ? undefined : `question-${a + i}`}>
              <QuestionNumber number={a + i} answered={!!answers[a + i]} />
              <FlagButton number={a + i} flags={flags} onFlag={onFlag} />
            </span>
          ))}
          <span className="selection-count">
            {values.length}/{max} selected
          </span>
        </div>
        <span>{group.prompt}</span>
      </legend>
      <div className="radio-options">
        {group.options.map((o, i) => (
          <label
            className={`choice-label ${values.includes(o.value) ? "checked" : ""}`}
            key={o.value}
          >
            <Checkbox
              id={i === 0 ? `answer-${a}` : undefined}
              checked={values.includes(o.value)}
              disabled={values.length >= max && !values.includes(o.value)}
              onChange={() => toggle(o.value)}
            />
            <b>{o.value}.</b>
            <span>{o.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
function Matching({ group, answers, onAnswer, flags, onFlag }) {
  const [active, setActive] = useState(group.range[0]);
  function choose(value) {
    onAnswer(active, value);
    const next = group.questions.find(
      (q) => q.number > active && !answers[q.number],
    );
    if (next) setActive(next.number);
  }
  return (
    <>
      {group.visual ? (
        <Visual
          visual={group.visual}
          selected={answers[active]}
          onSelect={choose}
        />
      ) : (
        <OptionBank options={group.options} />
      )}
      <div className="matching-list">
        {group.questions.map((q) => (
          <div
            key={q.number}
            className={`matching-row ${group.visual && active === q.number ? "active-match" : ""}`}
            id={`question-${q.number}`}
            onClick={() => setActive(q.number)}
          >
            <QuestionNumber number={q.number} answered={!!answers[q.number]} />
            <span>{q.text}</span>
            <Select
              size="compact"
              id={`answer-${q.number}`}
              aria-label={`Answer ${q.number}`}
              value={answers[q.number] || ""}
              onFocus={() => setActive(q.number)}
              onChange={(e) => onAnswer(q.number, e.target.value)}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
              }}
              onDrop={(e) => {
                e.preventDefault();
                let v = e.dataTransfer.getData("text/plain");
                if (group.options.some((o) => o.value === v))
                  onAnswer(q.number, v);
              }}
            >
              <option value="">Choose…</option>
              {group.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.value}
                  {o.value !== o.text ? ` – ${o.text}` : ""}
                </option>
              ))}
            </Select>
            <FlagButton number={q.number} flags={flags} onFlag={onFlag} />
          </div>
        ))}
      </div>
    </>
  );
}
function GapContent({ group, ...props }) {
  const showBank = group.type === "gap-match";
  return (
    <>
      {showBank && <OptionBank options={group.options} />}
      <div
        className={`gap-content ${group.layout === "flow" ? "flow-content" : ""}`}
      >
        {group.body.map((line, i) => {
          const heading = line.startsWith("# "),
            bullet = line.startsWith("• ");
          const content = heading
            ? line.slice(2)
            : bullet
              ? line.slice(2)
              : line;
          return (
            <div
              key={i}
              className={
                heading
                  ? "gap-heading"
                  : bullet
                    ? "gap-bullet"
                    : group.layout === "flow"
                      ? "flow-step"
                      : "gap-paragraph"
              }
            >
              {bullet && <span className="bullet">•</span>}
              <div>
                <InlineText
                  text={content}
                  {...props}
                  options={showBank ? group.options : null}
                />
              </div>
              {group.layout === "flow" && i < group.body.length - 1 && (
                <ArrowDown className="flow-arrow" size={20} />
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
function TableContent({ group, ...props }) {
  return (
    <div className="question-table-wrap">
      <table className="question-table">
        <thead>
          <tr>
            {group.headers.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {group.rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>
                  {String(cell)
                    .split("\n")
                    .map((line, k) => (
                      <div key={k}>
                        <InlineText text={line} {...props} />
                      </div>
                    ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function QuestionGroup({ group, ...props }) {
  const { range, title, instructions } = group;
  return (
    <section className="question-group">
      <div className="group-heading">
        <span>
          Question{range[0] === range[1] ? "" : "s"} {range[0]}
          {range[0] !== range[1] ? `–${range[1]}` : ""}
        </span>
        {group.limit && <span className="word-limit">{group.limit}</span>}
      </div>
      <p className="group-instructions">{instructions}</p>
      {title && <h3>{title}</h3>}
      {group.type === "radio" ? (
        group.questions.map((q) => (
          <RadioQuestion key={q.number} question={q} {...props} />
        ))
      ) : group.type === "multi" ? (
        <MultiChoice group={group} {...props} />
      ) : group.type === "match" || group.type === "map" ? (
        <Matching group={group} {...props} />
      ) : group.type === "table" ? (
        <TableContent group={group} {...props} />
      ) : (
        <GapContent group={group} {...props} />
      )}
    </section>
  );
}
export function QuestionSet({ groups, ...props }) {
  return (
    <div className="question-set">
      {groups.map((g) => (
        <QuestionGroup key={g.range.join("-")} group={g} {...props} />
      ))}
    </div>
  );
}
