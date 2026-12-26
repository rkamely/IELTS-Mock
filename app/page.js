"use client";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Headphones,
  History,
  LayoutDashboard,
  Menu,
  Mic,
  PenLine,
  Target,
  X,
} from "lucide-react";
import { skills, durations, getExam, grade, band } from "../data/exams";
import { Logo, SkillIcon, pad } from "./components/shared";
import Exam from "./components/Exam";
import Review from "./components/Review";
const icons = {
  Listening: Headphones,
  Reading: BookOpen,
  Writing: PenLine,
  Speaking: Mic,
};
const tests = [
  ["01", "Find your baseline"],
  ["02", "Strengthen your accuracy"],
  ["03", "Practice under pressure"],
  ["04", "Bring it all together"],
];
function App() {
  const [view, setView] = useState("library"),
    [selected, setSelected] = useState(null),
    [mode, setMode] = useState("Full mock"),
    [history, setHistory] = useState([]),
    [session, setSession] = useState(null),
    [result, setResult] = useState(null),
    [filter, setFilter] = useState("All skills"),
    [mobile, setMobile] = useState(false);
  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem("bandroom-history") || "[]"));
    } catch {}
  }, []);
  function start() {
    const sequence = mode === "Full mock" ? skills : [mode];
    setSession({
      test: selected,
      sequence,
      index: 0,
      results: {},
      started: Date.now(),
    });
    setSelected(null);
    setView("exam");
  }
  function complete(skill, answers, recordings) {
    const results = { ...session.results, [skill]: { answers, recordings } };
    if (session.index < session.sequence.length - 1) {
      setSession({ ...session, index: session.index + 1, results });
      return;
    }
    const finished = {
      test: session.test,
      sequence: session.sequence,
      results,
      date: Date.now(),
    };
    const safe = {
      ...finished,
      results: Object.fromEntries(
        Object.entries(results).map(([k, v]) => [k, { answers: v.answers }]),
      ),
    };
    const updated = [safe, ...history];
    setHistory(updated);
    try {
      localStorage.setItem("bandroom-history", JSON.stringify(updated));
    } catch {}
    setResult(finished);
    setView("review");
  }
  if (view === "exam" && session)
    return (
      <Exam
        key={`${session.test}-${session.index}`}
        test={session.test}
        skill={session.sequence[session.index]}
        sequence={session.sequence}
        index={session.index}
        onFinish={complete}
        onExit={() => {
          setView("library");
          setSession(null);
        }}
      />
    );
  if (view === "review" && result)
    return <Review result={result} onExit={() => setView("library")} />;
  const finishedCount = history.length;
  const scored = history.flatMap((h) =>
    Object.entries(h.results)
      .filter(([s]) => ["Reading", "Listening"].includes(s))
      .map(([s, r]) => {
        const e = getExam(h.test, s);
        return band(
          e.answers.filter((_, i) => grade(e, r.answers, i + 1)).length,
          s,
        );
      }),
  );
  return (
    <div className="dashboard">
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <Logo />
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          <button
            className={view === "library" ? "active" : ""}
            onClick={() => {
              setView("library");
              setMobile(false);
            }}
          >
            <LayoutDashboard size={19} /> Practice library
          </button>
          <button
            className={view === "history" ? "active" : ""}
            onClick={() => {
              setView("history");
              setMobile(false);
            }}
          >
            <History size={19} /> My attempts
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="small-card">
            <span className="online-dot" />{" "}
            <div>
              <b>Academic module</b>
              <p>Cambridge 21</p>
            </div>
          </div>
          <div className="profile">
            <span className="avatar">S</span>
            <div>
              <b>Self-study</b>
              <p>Personal workspace</p>
            </div>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <button
              className="mobile-toggle"
              onClick={() => setMobile(!mobile)}
              aria-label="Menu"
            >
              <Menu />
            </button>
            <span className="breadcrumb">
              Workspace <ChevronRight size={14} />{" "}
              <b>{view === "history" ? "My attempts" : "Practice library"}</b>
            </span>
          </div>
          <span className="local-badge">
            <span className="online-dot" /> Saved on this device
          </span>
        </header>
        <div className="content">
          {view === "library" ? (
            <>
              <div className="intro">
                <div>
                  <div className="eyebrow">
                    <span /> YOUR IELTS WORKSPACE
                  </div>
                  <h1>
                    Make every practice
                    <br className="wide-only" /> count
                    <span className="accent">.</span>
                  </h1>
                  <p>
                    Real Cambridge practice tests. A smarter way to build your
                    confidence, one skill at a time.
                  </p>
                </div>
                <div className="hero-art">
                  <div className="orbit orbit-a" />
                  <div className="orbit orbit-b" />
                  <div className="orbit orbit-c" />
                  <div className="hero-book">
                    <div className="book-text">
                      CAMBRIDGE
                      <br /> IELTS
                    </div>
                    <div className="book-number">
                      21<span>.</span>
                    </div>
                    <small>ACADEMIC</small>
                    <div className="book-lines" />
                  </div>
                  <div className="floating-card">
                    <span>
                      <Target size={20} />
                    </span>
                    <div>
                      <b>4 complete practice tests</b>
                      <small>Listening · Reading · Writing · Speaking</small>
                    </div>
                  </div>
                  <div className="spark">✳</div>
                </div>
              </div>
              <div className="stats">
                <div>
                  <span className="stat-icon">
                    <BookMarked size={19} />
                  </span>
                  <div>
                    <small>Available tests</small>
                    <strong>
                      4 <em>full mocks</em>
                    </strong>
                  </div>
                </div>
                <div>
                  <span className="stat-icon">
                    <CheckCircle2 size={19} />
                  </span>
                  <div>
                    <small>Completed attempts</small>
                    <strong>
                      {finishedCount} <em>sessions</em>
                    </strong>
                  </div>
                </div>
                <div>
                  <span className="stat-icon">
                    <Target size={19} />
                  </span>
                  <div>
                    <small>Best estimated band</small>
                    <strong>
                      {scored.length ? Math.max(...scored).toFixed(1) : "—"}{" "}
                      <em> L / R</em>
                    </strong>
                  </div>
                </div>
              </div>
              <div className="section-heading">
                <div>
                  <div className="eyebrow plain">THE COLLECTION</div>
                  <h2>Cambridge IELTS 21</h2>
                  <p>Academic · Authentic practice material</p>
                </div>
                <span className="collection-tag">2026 EDITION</span>
              </div>
              <div className="filter-tabs">
                {["All skills", ...skills].map((s) => {
                  const Icon = icons[s];
                  return (
                    <button
                      key={s}
                      onClick={() => setFilter(s)}
                      className={filter === s ? "chosen" : ""}
                    >
                      {Icon && <Icon size={15} />} {s}
                    </button>
                  );
                })}
              </div>
              <div className="test-grid">
                {tests.map(([number, sub], i) => (
                  <article className="test-card" key={number}>
                    <div className="card-top">
                      <div className="test-number">
                        {number}
                        <span>.</span>
                      </div>
                      <span className="card-state">
                        {history.some((h) => h.test === i + 1)
                          ? "PRACTICED"
                          : "AVAILABLE"}
                      </span>
                    </div>
                    <h3>Practice Test {i + 1}</h3>
                    <p>{sub}</p>
                    <div className="card-skills">
                      {(filter === "All skills" ? skills : [filter]).map(
                        (s) => (
                          <button
                            key={s}
                            title={`Start ${s}`}
                            onClick={() => {
                              setSelected(i + 1);
                              setMode(s);
                            }}
                          >
                            <SkillIcon skill={s} />
                            <span>{s}</span>
                          </button>
                        ),
                      )}
                    </div>
                    <div className="card-bottom">
                      <span>
                        <Clock size={15} />{" "}
                        {filter === "All skills"
                          ? "~ 2h 45m"
                          : `${durations[filter]} min`}
                      </span>
                      <button
                        className="primary small"
                        onClick={() => {
                          setSelected(i + 1);
                          setMode(
                            filter === "All skills" ? "Full mock" : filter,
                          );
                        }}
                      >
                        Start practice <ArrowRight size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              <footer>
                Practice independently · Results and progress are stored in your
                browser.
              </footer>
            </>
          ) : (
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
                history.map((h, i) => (
                  <div className="history-row" key={h.date}>
                    <span className="test-number">{pad(h.test)}</span>
                    <div>
                      <b>Practice Test {h.test}</b>
                      <p>
                        {h.sequence.join(" · ")} ·{" "}
                        {new Date(h.date).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      className="secondary"
                      onClick={() => {
                        setResult(h);
                        setView("review");
                      }}
                    >
                      Review <ArrowRight size={16} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="empty">
                  <History size={44} />
                  <h2>No attempts yet</h2>
                  <p>Your completed practice sessions will appear here.</p>
                  <button
                    className="primary"
                    onClick={() => setView("library")}
                  >
                    Browse tests <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="icon-button modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close"
            >
              <X />
            </button>
            <div className="eyebrow plain">CAMBRIDGE 21 · ACADEMIC</div>
            <h2>Practice Test {selected}</h2>
            <p>Choose your practice mode.</p>
            <button
              className={`mode-card full ${mode === "Full mock" ? "selected" : ""}`}
              onClick={() => setMode("Full mock")}
            >
              <span className="mode-icon">
                <Activity />
              </span>
              <div>
                <b>Full mock test</b>
                <small>All four skills · approx. 2h 45m</small>
              </div>
              <span className="radio" />
            </button>
            <div className="mode-grid">
              {skills.map((s) => (
                <button
                  key={s}
                  className={`mode-card ${mode === s ? "selected" : ""}`}
                  onClick={() => setMode(s)}
                >
                  <SkillIcon skill={s} />
                  <div>
                    <b>{s}</b>
                    <small>{durations[s]} min</small>
                  </div>
                  <span className="radio" />
                </button>
              ))}
            </div>
            <div className="note">
              <Clock size={17} /> Timed practice. Listening audio starts
              automatically. Speaking is self-practice.
            </div>
            <button className="primary wide" onClick={start}>
              Begin {mode === "Full mock" ? "full mock" : mode.toLowerCase()}{" "}
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
