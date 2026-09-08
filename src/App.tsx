import { useEffect, useRef, useState } from "react";
import { lessons, LESSON_COUNT } from "./lessons";
import {
  completeLesson,
  emptyProgress,
  parseProgress,
  saveProgress,
  STORAGE_KEY,
  type Progress,
} from "./progress";
import { PlayBoard } from "./components/PlayBoard";
function Knight({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 180"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M38 155h90v13H32v-13h6Zm5-15c0-27 12-43 37-58L57 93 30 79l13-24 28-15 8-23 17 17c31 5 43 25 40 53l-13 53H43Z"
        fill="currentColor"
      />
      <path
        d="m48 62 20-9M74 105c17-12 31-24 30-44"
        stroke="var(--paper)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="81" cy="49" r="4" fill="var(--paper)" />
    </svg>
  );
}
function PromiseCard() {
  return (
    <section className="promise">
      <div>
        <span className="eyebrow">THE KNIGHT’S PROMISE</span>
        <h2>
          A good player.
          <br />
          An even better friend.
        </h2>
      </div>
      <ol>
        <li>
          <span>01</span> Think before moving.
        </li>
        <li>
          <span>02</span> Be kind, win or lose.
        </li>
        <li>
          <span>03</span> Learn from mistakes.
        </li>
      </ol>
      <span className="promise-seal" aria-hidden="true">
        RK
        <br />
        <small>PLAY FAIR</small>
      </span>
    </section>
  );
}
export default function App() {
  const [storageWarning, setStorageWarning] = useState("");
  const [progress, setProgress] = useState<Progress>(() => {
    try {
      return parseProgress(localStorage.getItem(STORAGE_KEY));
    } catch {
      return emptyProgress();
    }
  });
  const [view, setView] = useState<"home" | "lesson" | "free" | "promise">(
    "home",
  );
  const [lesson, setLesson] = useState(0),
    [step, setStep] = useState(0),
    [solved, setSolved] = useState(false),
    [finished, setFinished] = useState(false),
    [resetConfirm, setResetConfirm] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    try {
      parseProgress(localStorage.getItem(STORAGE_KEY));
    } catch {
      setStorageWarning(
        "Saved progress could not be read. You can still play; your learning path starts fresh.",
      );
    }
  }, []);
  const [focusRequest, requestFocus] = useState(0);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!focusRequest) return;
    mainRef.current?.focus();
    window.scrollTo(0, 0);
  }, [focusRequest]);
  function navigate(destination: typeof view) {
    if (destination !== view) {
      setView(destination);
      requestFocus((n) => n + 1);
    }
  }
  function persist(next: Progress) {
    setProgress(next);
    try {
      saveProgress(next);
      setStorageWarning("");
    } catch {
      setStorageWarning(
        "This browser cannot save progress. You can keep playing, but progress lasts only while this page is open.",
      );
    }
  }
  function openLesson(id: number) {
    if (id > progress.completed.length) return;
    requestFocus((n) => n + 1);
    setLesson(id);
    setStep(0);
    setSolved(false);
    setFinished(false);
    setView("lesson");
  }
  const next = Math.min(progress.completed.length, LESSON_COUNT - 1);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <button
          className="brand"
          onClick={() => navigate("home")}
          aria-label="Rookie Knights home"
        >
          <Knight />
          <span>
            rookie
            <span className="brand-bottom">
              knights<span className="brand-dot">.</span>
            </span>
          </span>
        </button>
        <nav aria-label="Main navigation">
          <button
            className={view === "home" || view === "lesson" ? "nav-active" : ""}
            onClick={() => navigate("home")}
          >
            Learn chess
          </button>
          <button
            className={view === "free" ? "nav-active" : ""}
            onClick={() => navigate("free")}
          >
            Free play <span aria-hidden="true">↗</span>
          </button>
          <button
            className={`promise-nav ${view === "promise" ? "nav-active" : ""}`}
            onClick={() => navigate("promise")}
          >
            Our promise
          </button>
        </nav>
        <span className="header-note">SMALL MOVES. BIG DISCOVERIES.</span>
      </header>
      {storageWarning && (
        <div role="alert" className="storage-warning">
          {storageWarning}
        </div>
      )}
      <main id="main" ref={mainRef} tabIndex={-1}>
        {view === "home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow">
                  <span className="small-star" aria-hidden="true">
                    ✳
                  </span>{" "}
                  YOUR CHESS ADVENTURE STARTS HERE
                </span>
                <h1>
                  Great things start
                  <br />
                  with a <em>little move.</em>
                </h1>
                <p>
                  Chess is a game for two players who take turns moving pieces
                  to trap the other king.
                </p>
                <p className="hero-invite">
                  Let’s learn the board, meet the pieces, and find your first
                  checkmate. One thoughtful move at a time.
                </p>
                <div className="hero-actions">
                  <button className="primary" onClick={() => openLesson(next)}>
                    {progress.completed.length === LESSON_COUNT
                      ? "Revisit your final challenge"
                      : progress.completed.length
                        ? "Continue your adventure"
                        : "Let’s make your first move"}
                    <span aria-hidden="true">→</span>
                  </button>
                  <span>
                    No experience needed.
                    <br />
                    Just a little curiosity.
                  </span>
                </div>
              </div>
              <div
                className="hero-art"
                aria-label="An illustrated knight on a chessboard"
                role="img"
              >
                <div className="art-orbit" />
                <span className="art-note note-one">
                  A little courage
                  <br />
                  goes a long way.
                </span>
                <div className="art-board">
                  {Array.from({ length: 16 }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
                <Knight className="hero-knight" />
                <span className="art-spark spark-one">✳</span>
                <span className="art-spark spark-two">+</span>
                <span className="art-label">MEET YOUR INNER KNIGHT</span>
              </div>
            </section>
            <section className="journey" aria-labelledby="journey-heading">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">THE LEARNING PATH</span>
                  <h2 id="journey-heading">
                    Six small steps. A whole new game.
                  </h2>
                </div>
                <div className="progress-box">
                  <span>
                    <strong>{progress.completed.length}</strong> of{" "}
                    {LESSON_COUNT} chapters explored
                  </span>
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label="Lessons completed"
                    aria-valuemin={0}
                    aria-valuemax={LESSON_COUNT}
                    aria-valuenow={progress.completed.length}
                  >
                    {lessons.map((_, i) => (
                      <i
                        key={i}
                        className={
                          i < progress.completed.length ? "filled" : ""
                        }
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="lesson-map">
                {lessons.map((item, i) => {
                  const complete = progress.completed.includes(i),
                    locked = i > progress.completed.length;
                  return (
                    <button
                      key={item.title}
                      className={`lesson-item ${locked ? "locked" : ""} ${complete ? "completed" : ""} ${i === next && !complete ? "current" : ""}`}
                      disabled={locked}
                      onClick={() => openLesson(i)}
                      aria-label={`${i + 1}. ${item.title}. ${complete ? "Completed, replay" : locked ? "Locked, finish the previous chapter" : "Start lesson"}`}
                    >
                      <div className="lesson-top">
                        <span className="chapter-number">0{i + 1}</span>
                        <span className="lesson-state">
                          {complete
                            ? "✓ EXPLORED"
                            : locked
                              ? "LOCKED"
                              : i === next
                                ? "START HERE"
                                : "READY"}
                        </span>
                      </div>
                      <span className="lesson-illustration" aria-hidden="true">
                        {["▦", "♜ ♝", "♛ ♚", "♞ ♟", "♔", "⚑"][i]}
                      </span>
                      <h3>{item.title}</h3>
                      <p>{item.subtitle}</p>
                      <span className="lesson-link">
                        {complete
                          ? "Explore again"
                          : locked
                            ? "Up next"
                            : "Let’s explore"}
                        <span aria-hidden="true">{locked ? "—" : "→"}</span>
                      </span>
                      {complete && (
                        <span className="earned-mark">{item.mark}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
            <section className="free-banner">
              <div className="free-icon" aria-hidden="true">
                ♜
              </div>
              <div>
                <span className="eyebrow">ROOM TO EXPLORE</span>
                <h2>A board. A friend. Your move.</h2>
                <p>Try what you’ve learnt in a friendly game on one device.</p>
              </div>
              <button className="secondary" onClick={() => navigate("free")}>
                Play with a friend <span aria-hidden="true">↗</span>
              </button>
            </section>
            <PromiseCard />
          </>
        )}
        {view === "lesson" && (
          <section className="lesson-page">
            <button className="back-link" onClick={() => navigate("home")}>
              ← Back to your path
            </button>
            <div className="lesson-page-heading">
              <div>
                <span className="eyebrow">CHAPTER 0{lesson + 1} OF 06</span>
                <h1>{lessons[lesson].title}</h1>
              </div>
              <span className="step-count">
                {finished
                  ? "Chapter explored"
                  : `Challenge ${step + 1} of ${lessons[lesson].steps.length}`}
              </span>
            </div>
            {finished ? (
              <div className="completion">
                <div className="completion-mark">
                  <Knight />
                </div>
                <span className="eyebrow">A NEW MARK ON YOUR JOURNEY</span>
                <h2>{lessons[lesson].mark}</h2>
                <p>
                  {lesson === LESSON_COUNT - 1
                    ? "You know the pieces, the rules, and your first checkmate. Keep exploring at your own pace."
                    : "You’ve explored this chapter. Every thoughtful move helps you learn."}
                </p>
                <div className="completion-actions">
                  {lesson < LESSON_COUNT - 1 ? (
                    <button
                      className="primary"
                      onClick={() => openLesson(lesson + 1)}
                    >
                      Next chapter →
                    </button>
                  ) : (
                    <button
                      className="primary"
                      onClick={() => navigate("free")}
                    >
                      Play a friendly game →
                    </button>
                  )}
                  <button
                    className="secondary"
                    onClick={() => navigate("home")}
                  >
                    See your learning path
                  </button>
                  <button
                    className="text-button"
                    onClick={() => openLesson(lesson)}
                  >
                    Replay chapter
                  </button>
                </div>
              </div>
            ) : (
              <>
                <PlayBoard
                  key={`${lesson}-${step}`}
                  step={lessons[lesson].steps[step]}
                  onSuccess={() => setSolved(true)}
                  onReset={() => setSolved(false)}
                />
                {solved && (
                  <div className="continue-bar">
                    <span>✓ You’ve got it. Ready for the next step?</span>
                    <button
                      className="primary"
                      onClick={() => {
                        requestFocus((n) => n + 1);
                        if (step + 1 < lessons[lesson].steps.length) {
                          setStep(step + 1);
                          setSolved(false);
                        } else {
                          persist(completeLesson(progress, lesson));
                          setFinished(true);
                        }
                      }}
                    >
                      {step + 1 < lessons[lesson].steps.length
                        ? "Next challenge"
                        : "Finish chapter"}{" "}
                      →
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        )}
        {view === "free" && (
          <section className="lesson-page">
            <button className="back-link" onClick={() => navigate("home")}>
              ← Back to your path
            </button>
            <div className="lesson-page-heading">
              <div>
                <span className="eyebrow">THE FRIENDLY TABLE</span>
                <h1>Free play</h1>
              </div>
              <span className="step-count">Pass & play · No clock</span>
            </div>
            <PlayBoard key="free-play" />
          </section>
        )}
        {view === "promise" && (
          <section className="promise-page">
            <span className="eyebrow">MORE THAN A GAME</span>
            <h1>
              Every knight starts
              <br />
              with a promise.
            </h1>
            <p>
              Chess gives us a place to practise patience, curiosity and
              kindness. These are the moves that matter most.
            </p>
            <PromiseCard />
            <button
              className="primary print-button"
              onClick={() => window.print()}
            >
              Print the Knight’s Promise
            </button>
          </section>
        )}
      </main>
      <footer>
        <div>
          <strong>rookie knights.</strong>
          <span>Made for curious minds. Played with kindness.</span>
        </div>
        <div className="footer-actions">
          <button onClick={() => navigate("promise")}>Knight’s Promise</button>
          <button ref={resetButtonRef} onClick={() => setResetConfirm(true)}>
            Reset progress
          </button>
        </div>
        <p>Your learning stays in this browser. No accounts. No tracking.</p>
        {resetConfirm && (
          <div
            className="reset-confirm"
            role="group"
            aria-label="Confirm progress reset"
          >
            <p>
              Reset all six chapters and earned marks? You can start again from
              the first chapter.
            </p>
            <button
              className="secondary"
              onClick={() => {
                persist(emptyProgress());
                setResetConfirm(false);
                setView("home");
                requestFocus((n) => n + 1);
              }}
            >
              Yes, reset progress
            </button>
            <button
              className="text-button"
              autoFocus
              onClick={() => {
                setResetConfirm(false);
                resetButtonRef.current?.focus();
              }}
            >
              Keep my progress
            </button>
          </div>
        )}
      </footer>
    </>
  );
}
