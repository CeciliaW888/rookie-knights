import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Chess, type Square } from "chess.js";
import { restoreGame, snapshotGame } from "../game-state";
import { Board } from "./Board";
import { gameStatus, legalTargets, moveSafely } from "../chess";
import { playBlackReply, validateChallenge, type Step } from "../lessons";
import { useLang } from "../language";
import { strings, type Lang } from "../strings";
import { askComputer } from "../computer";
import { LEVELS, type Level } from "../engine";

// Feedback is stored as a message builder, not finished text, so switching language
// mid-challenge re-renders it in the new language with the current step's wording.
type Feedback = (lang: Lang, step: Step | undefined) => string;
export function PlayBoard({
  step,
  onSuccess,
  onReset,
  textHidden: textHiddenProp,
  onTextHiddenChange,
}: {
  step?: Step;
  onSuccess?: () => void;
  onReset?: () => void;
  // Optional control so the choice can outlive one challenge; otherwise local.
  textHidden?: boolean;
  onTextHiddenChange?: (hidden: boolean) => void;
}) {
  const lang = useLang();
  const t = strings[lang];
  const layoutRef = useRef<HTMLDivElement>(null);
  const newGameRef = useRef<HTMLButtonElement>(null);
  function focusSquare(square: Square) {
    layoutRef.current
      ?.querySelector<HTMLButtonElement>(`[data-square="${square}"]`)
      ?.focus();
  }
  const [position, setPosition] = useState(() =>
    snapshotGame(new Chess(step?.fen)),
  );
  const game = useMemo(() => restoreGame(position), [position]);
  const previousMove = position.history.at(-1);
  const last = previousMove ? [previousMove.from, previousMove.to] : [];
  const confirmationId = useId();
  const textId = useId();
  const [localTextHidden, setLocalTextHidden] = useState(false);
  const textHidden = textHiddenProp ?? localTextHidden;
  function toggleText() {
    setLocalTextHidden(!textHidden);
    onTextHiddenChange?.(!textHidden);
  }
  const [selected, setSelected] = useState<Square>();
  const [feedback, setFeedback] = useState<Feedback>();
  const [hint, setHint] = useState(false);
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState<Square>();
  const [correct, setCorrect] = useState<Square>();
  const [promotion, setPromotion] = useState<{ from: Square; to: Square }>();
  const [confirmNew, setConfirmNew] = useState(false);

  // Free play opponent. The computer only ever plays chess.js-legal moves.
  const settingsId = useId();
  const [opponent, setOpponent] = useState<"friend" | "computer">("friend");
  const [playerColour, setPlayerColour] = useState<"w" | "b">("w");
  const [level, setLevel] = useState<Level>("gentle");
  const vsComputer = !step && opponent === "computer";
  const gameOver = game.isGameOver();
  const computerTurn = vsComputer && !gameOver && game.turn() !== playerColour;
  // Settings lock once the player has moved, until the game ends or a new one starts.
  const playerMoves =
    position.history.length - (vsComputer && playerColour === "b" ? 1 : 0);
  const settingsLocked = !step && !gameOver && playerMoves > 0;
  function changeSettings(next: {
    opponent?: "friend" | "computer";
    colour?: "w" | "b";
    level?: Level;
  }) {
    if (next.opponent) setOpponent(next.opponent);
    if (next.colour) setPlayerColour(next.colour);
    if (next.level) setLevel(next.level);
    setPosition(snapshotGame(new Chess()));
    setSelected(undefined);
    setFeedback(undefined);
    setWrong(undefined);
    setPromotion(undefined);
    setConfirmNew(false);
  }
  useEffect(() => {
    if (!computerTurn) return;
    return askComputer(position.fen, level, (choice) => {
      const nextGame = restoreGame(position);
      let move = choice
        ? moveSafely(nextGame, choice.from, choice.to, choice.promotion)
        : null;
      if (!move) {
        // Defensive: the engine only proposes legal moves, but chess.js decides.
        const fallback = nextGame.moves({ verbose: true })[0];
        move = fallback
          ? moveSafely(nextGame, fallback.from, fallback.to, fallback.promotion)
          : null;
      }
      if (!move) return;
      const played = move;
      const finalGame = new Chess(nextGame.fen());
      setPosition(snapshotGame(nextGame));
      setSelected(undefined);
      setFeedback(() => (l: Lang) => {
        if (finalGame.isCheckmate()) return strings[l].computerWins;
        if (finalGame.isGameOver()) return gameStatus(finalGame, l);
        return strings[l].computerMoved(
          played.piece,
          played.from,
          played.to,
          played.captured,
        );
      });
    });
  }, [computerTurn, position, level]);

  // Against the computer, undo takes back its reply too, so it is your turn again.
  const undoCount = vsComputer && game.turn() === playerColour ? 2 : 1;
  const reset = () => {
    onReset?.();
    setPosition(snapshotGame(new Chess(step?.fen)));
    setSelected(undefined);
    setFeedback(() => (l: Lang) => strings[l].freshBoard);
    setHint(false);
    setDone(false);
    setCorrect(undefined);
    setWrong(undefined);
    setPromotion(undefined);
    setConfirmNew(false);
    if (confirmNew) newGameRef.current?.focus();
  };
  const succeed = (square: Square) => {
    setWrong(undefined);
    setDone(true);
    setCorrect(square);
    setFeedback(() => (_: Lang, s?: Step) => s!.success);
    onSuccess?.();
  };
  function apply(from: Square, to: Square, piece = "q") {
    if (promotion) focusSquare(to);
    setPromotion(undefined);
    const result = step
      ? validateChallenge(step, game, from, to, piece)
      : undefined;
    if (result === "wrong") {
      setWrong(to);
      setFeedback(() => (l: Lang, s?: Step) => strings[l].wrongMove(s!.task));
      return;
    }
    const nextGame = restoreGame(position);
    const move =
      result === "illegal" ? null : moveSafely(nextGame, from, to, piece);
    if (!move) {
      setWrong(to);
      setFeedback(() => (l: Lang) => strings[l].illegalMove);
      return;
    }
    setSelected(undefined);
    setWrong(undefined);
    if (step) {
      if (result === "complete") {
        setPosition(snapshotGame(nextGame));
        succeed(to);
        return;
      }
      if (!nextGame.isGameOver()) {
        const reply = playBlackReply(nextGame);
        if (reply) {
          setFeedback(
            () => (l: Lang) => strings[l].blackReplied(reply.from, reply.to),
          );
        }
      }
      if (nextGame.isGameOver()) {
        const finalGame = new Chess(nextGame.fen());
        setFeedback(
          () => (l: Lang) =>
            strings[l].tryAgainForMate(gameStatus(finalGame, l)),
        );
      }
    } else if (vsComputer) {
      const finalGame = new Chess(nextGame.fen());
      setFeedback(() => (l: Lang) => {
        if (finalGame.isCheckmate()) return strings[l].youWin;
        if (finalGame.isGameOver()) return gameStatus(finalGame, l);
        return strings[l].youMoved(move.piece, from, to, move.captured);
      });
    } else
      setFeedback(
        () => (l: Lang) =>
          strings[l].moved(move.color, move.piece, from, to, move.captured),
      );
    setPosition(snapshotGame(nextGame));
  }
  function cancelNewGame() {
    setConfirmNew(false);
    newGameRef.current?.focus();
  }
  function select(square: Square) {
    if (done || promotion) return;
    if (step?.square) {
      if (square === step.square) succeed(square);
      else {
        setWrong(square);
        setFeedback(
          () => (l: Lang, s?: Step) =>
            strings[l].foundSquare(square, s!.square!),
        );
      }
      return;
    }
    if (game.isGameOver() && (!step || step.mini)) {
      setFeedback(() => (l: Lang) => strings[l].gameFinished);
      return;
    }
    if (computerTurn) {
      setFeedback(() => (l: Lang) => strings[l].waitForComputer);
      return;
    }
    const piece = game.get(square);
    if (piece?.color === game.turn()) {
      setSelected(square === selected ? undefined : square);
      setWrong(undefined);
      setFeedback(() =>
        square === selected
          ? (l: Lang) => strings[l].selectionCleared
          : (l: Lang) => strings[l].pieceSelected(piece.type, square),
      );
      return;
    }
    if (!selected) {
      setWrong(square);
      const turn = game.turn();
      setFeedback(() => (l: Lang) => strings[l].chooseOwnPiece(turn));
      return;
    }
    const moves = game
      .moves({ square: selected, verbose: true })
      .filter((m) => m.to === square);
    if (!moves.length) {
      setWrong(square);
      const from = selected;
      setFeedback(() => (l: Lang) => strings[l].cannotMove(from, square));
      return;
    }
    if (moves.some((m) => m.promotion)) {
      setPromotion({ from: selected, to: square });
      return;
    }
    apply(selected, square);
  }
  return (
    <div ref={layoutRef} className="play-layout">
      <section
        className={`play-panel challenge-intro ${textHidden ? "text-hidden" : ""}`}
      >
        <button
          className="text-toggle"
          aria-expanded={!textHidden}
          aria-controls={textId}
          onClick={toggleText}
        >
          {textHidden ? t.showText : t.hideText}
          <span aria-hidden="true">{textHidden ? "↓" : "↑"}</span>
        </button>
        {step ? (
          <>
            <div id={textId} className="intro-text" hidden={textHidden}>
              <span className="eyebrow">{t.challengeEyebrow}</span>
              <h2>{step.title}</h2>
              <p>{step.text}</p>
            </div>
            <div className="task">
              <span className="tiny-label">{t.tryThis}</span>
              <strong>{step.task}</strong>
            </div>
          </>
        ) : (
          <>
            <div id={textId} className="intro-text" hidden={textHidden}>
              <span className="eyebrow">
                {vsComputer ? t.computerIntroEyebrow : t.freeIntroEyebrow}
              </span>
              <h2>{t.freeIntroTitle}</h2>
              <p>{vsComputer ? t.computerIntroText : t.freeIntroText}</p>
            </div>
            {settingsLocked ? (
              <p className="settings-summary">
                {t.settingsSummary(vsComputer, playerColour, level)}{" "}
                <span>{t.settingsLocked}</span>
              </p>
            ) : (
              <div className="opponent-settings">
                <fieldset className="segmented">
                  <legend>{t.opponentLegend}</legend>
                  {(["friend", "computer"] as const).map((value) => (
                    <label key={value}>
                      <input
                        type="radio"
                        name={`${settingsId}-opponent`}
                        checked={opponent === value}
                        onChange={() => changeSettings({ opponent: value })}
                      />
                      <span>
                        {value === "friend"
                          ? t.opponentFriend
                          : t.opponentComputer}
                      </span>
                    </label>
                  ))}
                </fieldset>
                {opponent === "computer" && (
                  <>
                    <fieldset className="segmented">
                      <legend>{t.colourLegend}</legend>
                      {(["w", "b"] as const).map((value) => (
                        <label key={value}>
                          <input
                            type="radio"
                            name={`${settingsId}-colour`}
                            checked={playerColour === value}
                            onChange={() => changeSettings({ colour: value })}
                          />
                          <span>{t.colourOption[value]}</span>
                        </label>
                      ))}
                    </fieldset>
                    <fieldset className="segmented">
                      <legend>{t.levelLegend}</legend>
                      {LEVELS.map((value) => (
                        <label key={value}>
                          <input
                            type="radio"
                            name={`${settingsId}-level`}
                            checked={level === value}
                            onChange={() => changeSettings({ level: value })}
                          />
                          <span>{t.levelName[value]}</span>
                        </label>
                      ))}
                    </fieldset>
                    <p className="level-hint">{t.levelHint[level]}</p>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </section>
      <Board
        game={game}
        selected={selected}
        targets={selected ? legalTargets(game, selected) : []}
        last={last}
        onSquare={select}
        disabled={done || Boolean(promotion)}
        correct={correct}
        incorrect={wrong}
        flipped={vsComputer && playerColour === "b"}
      />
      <aside className="play-panel play-tools">
        {(!step || step.mini) && (
          <div className="turn-status" aria-live="polite">
            <span
              className={`turn-dot ${game.turn() === "b" ? "black" : ""}`}
            />
            {!vsComputer || gameOver
              ? gameStatus(game, lang)
              : computerTurn
                ? t.computerThinking
                : t.yourMove(playerColour, game.isCheck())}
          </div>
        )}
        {promotion && (
          <div
            className="promotion"
            role="group"
            aria-label={t.choosePromotion}
          >
            <h3>{t.promotionQuestion}</h3>
            <div className="promotion-options">
              {(["q", "r", "b", "n"] as const).map((p) => (
                <button
                  key={p}
                  autoFocus={p === "q"}
                  onClick={() => apply(promotion.from, promotion.to, p)}
                >
                  {t.promotionOption(p)}
                </button>
              ))}
            </div>
            <button
              className="text-button"
              onClick={() => {
                focusSquare(promotion.from);
                setPromotion(undefined);
              }}
            >
              {t.cancelPromotion}
            </button>
          </div>
        )}
        <div
          className={`feedback ${done ? "success" : ""}`}
          role="status"
          aria-live="polite"
        >
          {done && (
            <span className="feedback-icon" aria-hidden="true">
              ✓
            </span>
          )}
          <p>{feedback ? feedback(lang, step) : t.defaultFeedback}</p>
        </div>
        <div className="controls">
          {step ? (
            <>
              <button
                className="secondary"
                onClick={() => setHint(!hint)}
                aria-expanded={hint}
              >
                {hint ? t.hideHint : t.showHint}
              </button>
              <button className="text-button" onClick={reset}>
                {t.retry}
              </button>
            </>
          ) : (
            <>
              <button
                className="secondary"
                disabled={position.history.length < undoCount}
                onClick={() => {
                  const nextGame = restoreGame(position);
                  for (let i = 0; i < undoCount; i++) nextGame.undo();
                  setPosition(snapshotGame(nextGame));
                  setSelected(undefined);
                  setFeedback(() => (l: Lang) => strings[l].undone);
                  setWrong(undefined);
                  setPromotion(undefined);
                }}
              >
                {t.undo}
              </button>
              <button
                ref={newGameRef}
                className="text-button"
                onClick={() => setConfirmNew(true)}
              >
                {t.newGame}
              </button>
            </>
          )}
        </div>
        {hint && step && (
          <p className="hint">
            <strong>{t.nudge}</strong> {step.hint}
          </p>
        )}
        {confirmNew && (
          <div
            className="inline-confirm"
            role="alertdialog"
            aria-labelledby={`${confirmationId}-title`}
            aria-describedby={`${confirmationId}-description`}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                cancelNewGame();
              }
            }}
          >
            <p>
              <span id={`${confirmationId}-title`}>{t.newGameTitle}</span>{" "}
              <span id={`${confirmationId}-description`}>
                {t.newGameDescription}
              </span>
            </p>
            <button className="primary" onClick={reset}>
              {t.startNewGame}
            </button>
            <button className="text-button" autoFocus onClick={cancelNewGame}>
              {t.keepPlaying}
            </button>
          </div>
        )}
        <div className="board-key" hidden={textHidden}>
          <span>
            <i className="key-selected" /> {t.keySelected}
          </span>
          <span>
            <i className="key-target" /> {t.keyLegal}
          </span>
          <span>
            <i className="key-last" /> {t.keyLast}
          </span>
          <span>
            <b>!</b> {t.keyCheck}
          </span>
        </div>
        {!step && (
          <details hidden={textHidden}>
            <summary>{t.specialSummary}</summary>
            {t.specialMoves.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </details>
        )}
      </aside>
    </div>
  );
}
