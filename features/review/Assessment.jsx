import { Card, Select } from "@/components/ui";
import { getExam } from "@/data/books";
import { overallBand, scoreExam, speakingBand, writingBand } from "@/lib/exam";

export function ScoreSummary({ result }) {
  const values = {};
  for (const skill of result.sequence) {
    const exam = getExam(result.bookId, result.testId, skill);
    const assessment = result.assessments?.[skill];
    values[skill] = exam.answers
      ? scoreExam(exam, result.results[skill].answers || {}, skill).band
      : skill === "Writing"
        ? writingBand(assessment?.[0], assessment?.[1])
        : speakingBand(assessment);
  }
  const overall = overallBand(values);
  return (
    <Card className="mb-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Estimated scores</h2>
        {result.sequence.length === 4 && (
          <span className="text-sm font-semibold">
            Overall band{" "}
            {overall === null ? "— Pending assessment" : overall.toFixed(1)}
          </span>
        )}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {result.sequence.map((skill) => (
          <div key={skill} className="rounded-xl border border-line p-3">
            <div className="text-sm text-muted">{skill}</div>
            <strong className="text-2xl">
              {values[skill] == null ? "—" : values[skill].toFixed(1)}
            </strong>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">
        Listening and Reading use approximate band conversions. Writing and
        Speaking estimates use your manual assessment.
      </p>
    </Card>
  );
}

export function Assessment({ skill, task, assessments = {}, onChange }) {
  const writing = skill === "Writing";
  const values = writing ? assessments.Writing?.[task] : assessments.Speaking;
  const criteria = writing
    ? [
        task === 0 ? "Task achievement" : "Task response",
        "Coherence and cohesion",
        "Lexical resource",
        "Grammatical range and accuracy",
      ]
    : [
        "Fluency and coherence",
        "Lexical resource",
        "Grammatical range and accuracy",
        "Pronunciation",
      ];
  function change(index, value) {
    const next = Array.from({ length: 4 }, (_, i) => values?.[i] ?? "");
    next[index] = value === "" ? "" : Number(value);
    onChange?.({
      ...assessments,
      [skill]: writing ? { ...assessments.Writing, [task]: next } : next,
    });
  }
  return (
    <div className="self-assess">
      <h3>{writing ? `Task ${task + 1} assessment` : "Speaking assessment"}</h3>
      <p>
        Enter self-assessed or tutor-assessed bands for each criterion.{" "}
        {writing
          ? "Task 2 counts twice toward the Writing score."
          : "Assess your performance across all three parts."}
      </p>
      {criteria.map((criterion, index) => (
        <label
          key={criterion}
          className="flex flex-wrap items-center justify-between gap-2"
        >
          <span>{criterion}</span>
          <Select
            aria-label={criterion}
            value={values?.[index] ?? ""}
            onChange={(e) => change(index, e.target.value)}
            className="w-28"
          >
            <option value="">Unrated</option>
            {Array.from({ length: 10 }, (_, n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </Select>
        </label>
      ))}
    </div>
  );
}
