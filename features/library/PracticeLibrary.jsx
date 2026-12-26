import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Clock,
  Target,
  BookOpen,
  Headphones,
  Mic,
  PenLine,
} from "lucide-react";
import { SkillIcon } from "@/components/branding/shared";
import { Badge, Button, Card, Select } from "@/components/ui";
import { skills, durations } from "@/lib/exam";
import { pad } from "@/lib/format";
const icons = {
  Listening: Headphones,
  Reading: BookOpen,
  Writing: PenLine,
  Speaking: Mic,
};

function Hero({ book }) {
  return (
    <div className="intro">
      <div>
        <div className="eyebrow">
          <span /> YOUR IELTS WORKSPACE
        </div>
        <h1>
          Make every practice
          <br className="wide-only" /> count<span className="accent">.</span>
        </h1>
        <p>
          Real Cambridge practice tests. A smarter way to build your confidence,
          one skill at a time.
        </p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="orbit orbit-a" />
        <div className="orbit orbit-b" />
        <div className="orbit orbit-c" />
        <div className="hero-book">
          <div className="book-text">
            CAMBRIDGE
            <br /> IELTS
          </div>
          <div className="book-number">
            {book.number}
            <span>.</span>
          </div>
          <small>{book.module.toUpperCase()}</small>
          <div className="book-lines" />
        </div>
        <div className="floating-card">
          <span>
            <Target size={20} />
          </span>
          <div>
            <b>{book.tests.length} complete practice tests</b>
            <small>Listening · Reading · Writing · Speaking</small>
          </div>
        </div>
        <div className="spark">✳</div>
      </div>
    </div>
  );
}
function StatCard({ icon: Icon, label, value, caption }) {
  return (
    <Card className="flex items-center gap-[13px] p-[17px] sm:p-[18px]">
      <span className="stat-icon grid size-10 shrink-0 place-items-center rounded-[10px] bg-brand-soft text-brand">
        <Icon size={19} />
      </span>
      <div>
        <small>{label}</small>
        <strong>
          {value} <em>{caption}</em>
        </strong>
      </div>
    </Card>
  );
}
function TestCard({ test, book, history, filter, onSelect }) {
  const availableSkills = filter === "All skills" ? skills : [filter];
  const attempted = history.some(
    (h) => h.bookId === book.id && h.testId === test.id,
  );
  return (
    <Card
      as="article"
      className="test-card p-[22px] transition-shadow hover:shadow-lg"
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="test-number">
          {pad(test.id)}
          <span>.</span>
        </div>
        <Badge className="card-state">
          {attempted ? "PRACTICED" : "AVAILABLE"}
        </Badge>
      </div>
      <h3>Practice Test {test.id}</h3>
      <p>{test.subtitle || `${book.module} practice`}</p>
      <div className="card-skills">
        {availableSkills.map((skill) => (
          <button
            key={skill}
            title={`Start ${skill}`}
            onClick={() => onSelect(test.id, skill)}
          >
            <SkillIcon skill={skill} />
            <span>{skill}</span>
          </button>
        ))}
      </div>
      <div className="card-bottom">
        <span>
          <Clock size={15} />{" "}
          {filter === "All skills" ? "~ 2h 45m" : `${durations[filter]} min`}
        </span>
        <Button
          size="sm"
          onClick={() =>
            onSelect(test.id, filter === "All skills" ? "Full mock" : filter)
          }
        >
          Start practice <ArrowRight size={16} />
        </Button>
      </div>
    </Card>
  );
}
export function PracticeLibrary({
  book,
  books,
  onBookChange,
  history,
  bestBand,
  filter,
  onFilterChange,
  onSelectTest,
}) {
  return (
    <>
      <Hero book={book} />
      <div className="stats">
        <StatCard
          icon={BookMarked}
          label="Available tests"
          value={books.reduce((sum, b) => sum + b.tests.length, 0)}
          caption="full mocks"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed attempts"
          value={history.length}
          caption="sessions"
        />
        <StatCard
          icon={Target}
          label="Best estimated band"
          value={bestBand}
          caption="L / R"
        />
      </div>
      <div className="section-heading">
        <div>
          <div className="eyebrow plain">THE COLLECTION</div>
          <h2>{book.title}</h2>
          <p>{book.module} · Authentic practice material</p>
        </div>
        <div className="flex items-center gap-2.5">
          {books.length > 1 && (
            <Select
              aria-label="Choose a Cambridge book"
              value={book.id}
              onChange={(e) => onBookChange(e.target.value)}
            >
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} · {b.module}
                </option>
              ))}
            </Select>
          )}
          <Badge className="collection-tag">{book.edition} EDITION</Badge>
        </div>
      </div>
      <div className="filter-tabs">
        {["All skills", ...skills].map((skill) => {
          const Icon = icons[skill];
          return (
            <button
              key={skill}
              onClick={() => onFilterChange(skill)}
              className={filter === skill ? "chosen" : ""}
              aria-pressed={filter === skill}
            >
              {Icon && <Icon size={15} />} {skill}
            </button>
          );
        })}
      </div>
      <div className="test-grid">
        {book.tests.map((test) => (
          <TestCard
            key={test.id}
            test={test}
            book={book}
            history={history}
            filter={filter}
            onSelect={onSelectTest}
          />
        ))}
      </div>
      <footer>
        Practice independently · Results and progress are stored in your
        browser.
      </footer>
    </>
  );
}
