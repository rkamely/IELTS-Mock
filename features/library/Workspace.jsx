"use client";
import { useEffect, useState } from "react";
import { books, defaultBookId, getBook, getExam, getTest } from "@/data/books";
import { scoreExam } from "@/lib/exam";
import { skills, EXAM_MODE } from "@/lib/exam-rules";
import { readHistory, saveHistory, isAvailableAttempt } from "@/lib/history";
import Exam from "@/features/exam/Exam";
import Review from "@/features/review/Review";
import { WorkspaceLayout } from "./WorkspaceLayout";
import { PracticeLibrary } from "./PracticeLibrary";
import { AttemptHistory } from "./AttemptHistory";
import { PracticeDialog } from "./PracticeDialog";

export default function Workspace() {
  const [view, setView] = useState("library");
  const [bookId, setBookId] = useState(defaultBookId);
  const [selection, setSelection] = useState(null);
  const [mode, setMode] = useState("Full mock");
  const [timingMode, setTimingMode] = useState(EXAM_MODE);
  const [history, setHistory] = useState([]);
  const [session, setSession] = useState(null);
  const [result, setResult] = useState(null);
  const [filter, setFilter] = useState("All skills");
  const book = getBook(bookId);

  useEffect(() => {
    setHistory(readHistory(localStorage));
  }, []);

  function selectTest(testId, selectedMode) {
    setSelection({ bookId, testId });
    setMode(selectedMode);
    setTimingMode(EXAM_MODE);
  }
  function start() {
    setSession({
      ...selection,
      sequence: mode === "Full mock" ? skills : [mode],
      timingMode,
      index: 0,
      results: {},
    });
    setSelection(null);
    setView("exam");
  }
  function complete(skill, answers, recordings, metadata) {
    const results = {
      ...session.results,
      [skill]: { answers, recordings, metadata },
    };
    if (session.index < session.sequence.length - 1) {
      setSession({ ...session, index: session.index + 1, results });
      return;
    }
    const finished = {
      bookId: session.bookId,
      testId: session.testId,
      sequence: session.sequence,
      timingMode: session.timingMode,
      results,
      date: Date.now(),
    };
    const safe = {
      ...finished,
      results: Object.fromEntries(
        Object.entries(results).map(([key, value]) => [
          key,
          { answers: value.answers, metadata: value.metadata },
        ]),
      ),
    };
    const updated = [safe, ...history];
    setHistory(updated);
    saveHistory(localStorage, updated);
    setResult(finished);
    setSession(null);
    setView("review");
  }
  function returnToLibrary() {
    setView("library");
    setSession(null);
  }
  if (view === "exam" && session)
    return (
      <Exam
        key={`${session.bookId}-${session.testId}-${session.index}`}
        bookId={session.bookId}
        testId={session.testId}
        skill={session.sequence[session.index]}
        sequence={session.sequence}
        index={session.index}
        timingMode={session.timingMode}
        onFinish={complete}
        onExit={returnToLibrary}
      />
    );
  function updateAssessment(assessments) {
    setResult((old) => ({ ...old, assessments }));
    const updated = history.map((attempt) =>
      attempt.bookId === result.bookId &&
      attempt.testId === result.testId &&
      attempt.date === result.date
        ? { ...attempt, assessments }
        : attempt,
    );
    setHistory(updated);
    saveHistory(localStorage, updated);
  }
  if (view === "review" && result)
    return (
      <Review
        result={result}
        onExit={returnToLibrary}
        onAssessmentChange={updateAssessment}
      />
    );

  const scores = history.filter(isAvailableAttempt).flatMap((attempt) =>
    Object.entries(attempt.results || {})
      .filter(([skill]) => skill === "Reading" || skill === "Listening")
      .map(([skill, response]) => {
        const exam = getExam(attempt.bookId, attempt.testId, skill);
        return scoreExam(exam, response.answers || {}, skill).band;
      }),
  );
  const bestBand = scores.length ? Math.max(...scores).toFixed(1) : "—";
  return (
    <WorkspaceLayout book={book} view={view} onNavigate={setView}>
      {view === "library" ? (
        <PracticeLibrary
          book={book}
          books={books}
          onBookChange={setBookId}
          history={history}
          bestBand={bestBand}
          filter={filter}
          onFilterChange={setFilter}
          onSelectTest={selectTest}
        />
      ) : (
        <AttemptHistory
          history={history}
          onBrowse={() => setView("library")}
          onReview={(attempt) => {
            setResult(attempt);
            setView("review");
          }}
        />
      )}
      {selection && (
        <PracticeDialog
          book={getBook(selection.bookId)}
          test={getTest(selection.bookId, selection.testId)}
          mode={mode}
          onModeChange={setMode}
          timingMode={timingMode}
          onTimingModeChange={setTimingMode}
          onClose={() => setSelection(null)}
          onStart={start}
        />
      )}
    </WorkspaceLayout>
  );
}
