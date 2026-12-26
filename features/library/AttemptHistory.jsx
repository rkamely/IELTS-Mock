import { ArrowRight, History } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { getBook } from "@/data/books";
import { isAvailableAttempt } from "@/lib/history";
import { EXAM_MODE } from "@/lib/exam-rules";
import { pad } from "@/lib/format";
export function AttemptHistory({ history, onBrowse, onReview }) {
  return (
    <>
      <div className="section-heading history-heading">
        <div>
          <div className="eyebrow plain">YOUR PROGRESS</div>
          <h1>
            My attempts<span className="accent">.</span>
          </h1>
          <p>Revisit your answers and review the source material.</p>
        </div>
      </div>
      {history.length ? (
        history.map((attempt, i) => (
          <Card
            key={`${attempt.bookId}-${attempt.testId}-${attempt.date}-${i}`}
            className="history-row flex items-center gap-5 p-5"
          >
            <span className="test-number">{pad(attempt.testId)}</span>
            <div>
              <b>
                {getBook(attempt.bookId)?.shortTitle || attempt.bookId} ·
                Practice Test {attempt.testId}
              </b>
              <p>
                {attempt.sequence?.join(" · ")} ·{" "}
                {attempt.timingMode === EXAM_MODE
                  ? "Exam conditions"
                  : "Practice"}{" "}
                · {new Date(attempt.date).toLocaleDateString()}
              </p>
            </div>
            <Button
              variant="secondary"
              disabled={!isAvailableAttempt(attempt)}
              onClick={() => onReview(attempt)}
            >
              Review <ArrowRight size={16} />
            </Button>
          </Card>
        ))
      ) : (
        <Card className="empty">
          <History size={44} />
          <h2>No attempts yet</h2>
          <p>Your completed practice sessions will appear here.</p>
          <Button onClick={onBrowse}>
            Browse tests <ArrowRight size={16} />
          </Button>
        </Card>
      )}
    </>
  );
}
