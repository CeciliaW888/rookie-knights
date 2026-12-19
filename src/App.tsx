import { useEffect, useRef, useState } from "react";
import { lessonsFor, LESSON_COUNT } from "./lessons";
import {
  completeLesson,
  emptyProgress,
  parseProgress,
  saveProgress,
  STORAGE_KEY,
  type Progress,
} from "./progress";
import { PlayBoard } from "./components/PlayBoard";
import {
  initialLang,
  LangContext,
  saveLang,
  useStrings,
  type Lang,
} from "./language";
import { strings } from "./strings";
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
  const t = useStrings();
  return (
    <section className="promise">
      <div>
        <span className="eyebrow">{t.promiseEyebrow}</span>
        <h2>{t.promiseTitle}</h2>
      </div>
      <ol>
        {t.promiseItems.map((item, i) => (
          <li key={i}>
            <span>0{i + 1}</span> {item}
          </li>
        ))}
      </ol>
      <span className="promise-seal" aria-hidden="true">
        RK
        <br />
        <small>{t.promiseSeal}</small>
      </span>
    </section>
  );
}
export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const t = strings[lang];
  const lessons = lessonsFor(lang);
  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = t.documentTitle;
  }, [t]);
  function switchLanguage() {
    const nextLang = lang === "en" ? "zh" : "en";
    setLang(nextLang);
    saveLang(nextLang);
  }
  // Warnings are stored by kind so they follow the language switch.
  const [storageWarning, setStorageWarning] = useState<
    "" | "storageUnreadable" | "storageUnavailable"
  >("");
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
  // Hiding the explanations lasts for the visit, across challenges and free play.
  const [textHidden, setTextHidden] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    try {
      parseProgress(localStorage.getItem(STORAGE_KEY));
    } catch {
      setStorageWarning("storageUnreadable");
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
      setStorageWarning("storageUnavailable");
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
    <LangContext.Provider value={lang}>
      <a className="skip-link" href="#main">
        {t.skipLink}
      </a>
      <header className="site-header">
        <button
          className="brand"
          onClick={() => navigate("home")}
          aria-label={t.brandHome}
        >
          <Knight />
          <span>
            rookie
            <span className="brand-bottom">
              knights<span className="brand-dot">.</span>
            </span>
          </span>
        </button>
        <nav aria-label={t.navLabel}>
          <button
            className={view === "home" || view === "lesson" ? "nav-active" : ""}
            onClick={() => navigate("home")}
          >
            {t.navLearn}
          </button>
          <button
            className={view === "free" ? "nav-active" : ""}
            onClick={() => navigate("free")}
          >
            {t.navFree} <span aria-hidden="true">↗</span>
          </button>
          <button
            className={`promise-nav ${view === "promise" ? "nav-active" : ""}`}
            onClick={() => navigate("promise")}
          >
            {t.navPromise}
          </button>
        </nav>
        <span className="header-note">{t.headerNote}</span>
        <button
          className="lang-switch"
          onClick={switchLanguage}
          lang={t.switchTo.lang}
          aria-label={t.switchTo.label}
        >
          {t.switchTo.short}
        </button>
      </header>
      {storageWarning && (
        <div role="alert" className="storage-warning">
          {t[storageWarning]}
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
                  {t.heroEyebrow}
                </span>
                <h1>{t.heroTitle}</h1>
                <p>{t.heroWhat}</p>
                <p className="hero-invite">{t.heroInvite}</p>
                <div className="hero-actions">
                  <button className="primary" onClick={() => openLesson(next)}>
                    {progress.completed.length === LESSON_COUNT
                      ? t.ctaRevisit
                      : progress.completed.length
                        ? t.ctaContinue
                        : t.ctaStart}
                    <span aria-hidden="true">→</span>
                  </button>
                  <span>{t.heroAside}</span>
                </div>
              </div>
              <div className="hero-art" aria-label={t.heroArtLabel} role="img">
                <div className="art-orbit" />
                <span className="art-note note-one">{t.artNote}</span>
                <div className="art-board">
                  {Array.from({ length: 16 }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
                <Knight className="hero-knight" />
                <span className="art-spark spark-one">✳</span>
                <span className="art-spark spark-two">+</span>
                <span className="art-label">{t.artLabel}</span>
              </div>
            </section>
            <section className="journey" aria-labelledby="journey-heading">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">{t.journeyEyebrow}</span>
                  <h2 id="journey-heading">{t.journeyTitle}</h2>
                </div>
                <div className="progress-box">
                  <span>
                    {t.chaptersExplored(
                      progress.completed.length,
                      LESSON_COUNT,
                    )}
                  </span>
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label={t.progressLabel}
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
                      key={i}
                      className={`lesson-item ${locked ? "locked" : ""} ${complete ? "completed" : ""} ${i === next && !complete ? "current" : ""}`}
                      disabled={locked}
                      onClick={() => openLesson(i)}
                      aria-label={t.lessonAria(
                        i + 1,
                        item.title,
                        complete
                          ? t.ariaCompleted
                          : locked
                            ? t.ariaLocked
                            : t.ariaStart,
                      )}
                    >
                      <div className="lesson-top">
                        <span className="chapter-number">0{i + 1}</span>
                        <span className="lesson-state">
                          {complete
                            ? t.badgeExplored
                            : locked
                              ? t.badgeLocked
                              : i === next
                                ? t.badgeStart
                                : t.badgeReady}
                        </span>
                      </div>
                      <span className="lesson-illustration" aria-hidden="true">
                        {["▦", "♜ ♝", "♛ ♚", "♞ ♟", "♔", "⚑"][i]}
                      </span>
                      <h3>{item.title}</h3>
                      <p>{item.subtitle}</p>
                      <span className="lesson-link">
                        {complete
                          ? t.linkAgain
                          : locked
                            ? t.linkUpNext
                            : t.linkExplore}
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
                <span className="eyebrow">{t.freeBannerEyebrow}</span>
                <h2>{t.freeBannerTitle}</h2>
                <p>{t.freeBannerText}</p>
              </div>
              <button className="secondary" onClick={() => navigate("free")}>
                {t.freeBannerCta} <span aria-hidden="true">↗</span>
              </button>
            </section>
            <PromiseCard />
          </>
        )}
        {view === "lesson" && (
          <section className="lesson-page">
            <button className="back-link" onClick={() => navigate("home")}>
              {t.backToPath}
            </button>
            <div className="lesson-page-heading">
              <div>
                <span className="eyebrow">
                  {t.chapterOf(lesson + 1, LESSON_COUNT)}
                </span>
                <h1>{lessons[lesson].title}</h1>
              </div>
              <span className="step-count">
                {finished
                  ? t.chapterExplored
                  : t.challengeOf(step + 1, lessons[lesson].steps.length)}
              </span>
            </div>
            {finished ? (
              <div className="completion">
                <div className="completion-mark">
                  <Knight />
                </div>
                <span className="eyebrow">{t.completionEyebrow}</span>
                <h2>{lessons[lesson].mark}</h2>
                <p>
                  {lesson === LESSON_COUNT - 1
                    ? t.completionFinal
                    : t.completionChapter}
                </p>
                <div className="completion-actions">
                  {lesson < LESSON_COUNT - 1 ? (
                    <button
                      className="primary"
                      onClick={() => openLesson(lesson + 1)}
                    >
                      {t.nextChapter}
                    </button>
                  ) : (
                    <button
                      className="primary"
                      onClick={() => navigate("free")}
                    >
                      {t.playFriendly}
                    </button>
                  )}
                  <button
                    className="secondary"
                    onClick={() => navigate("home")}
                  >
                    {t.seeLearningPath}
                  </button>
                  <button
                    className="text-button"
                    onClick={() => openLesson(lesson)}
                  >
                    {t.replayChapter}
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
                  textHidden={textHidden}
                  onTextHiddenChange={setTextHidden}
                />
                {solved && (
                  <div className="continue-bar">
                    <span>{t.gotIt}</span>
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
                        ? t.nextChallenge
                        : t.finishChapter}{" "}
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
              {t.backToPath}
            </button>
            <div className="lesson-page-heading">
              <div>
                <span className="eyebrow">{t.freeTableEyebrow}</span>
                <h1>{t.freePlayTitle}</h1>
              </div>
              <span className="step-count">{t.freePlayMeta}</span>
            </div>
            <PlayBoard
              key="free-play"
              textHidden={textHidden}
              onTextHiddenChange={setTextHidden}
            />
          </section>
        )}
        {view === "promise" && (
          <section className="promise-page">
            <span className="eyebrow">{t.promisePageEyebrow}</span>
            <h1>{t.promisePageTitle}</h1>
            <p>{t.promisePageText}</p>
            <PromiseCard />
            <button
              className="primary print-button"
              onClick={() => window.print()}
            >
              {t.printPromise}
            </button>
          </section>
        )}
      </main>
      <footer>
        <div>
          <strong>rookie knights.</strong>
          <span>{t.footerTagline}</span>
        </div>
        <div className="footer-actions">
          <button onClick={() => navigate("promise")}>{t.footerPromise}</button>
          <button ref={resetButtonRef} onClick={() => setResetConfirm(true)}>
            {t.resetProgress}
          </button>
        </div>
        <p>{t.footerPrivacy}</p>
        {resetConfirm && (
          <div
            className="reset-confirm"
            role="group"
            aria-label={t.resetConfirmLabel}
          >
            <p>{t.resetConfirmText}</p>
            <button
              className="secondary"
              onClick={() => {
                persist(emptyProgress());
                setResetConfirm(false);
                setView("home");
                requestFocus((n) => n + 1);
              }}
            >
              {t.resetYes}
            </button>
            <button
              className="text-button"
              autoFocus
              onClick={() => {
                setResetConfirm(false);
                resetButtonRef.current?.focus();
              }}
            >
              {t.resetKeep}
            </button>
          </div>
        )}
      </footer>
    </LangContext.Provider>
  );
}
