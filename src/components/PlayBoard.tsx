import { useId, useMemo, useRef, useState } from "react";
import { Chess, type Square } from "chess.js";
import { restoreGame, snapshotGame } from "../game-state";
import { Board } from "./Board";
import { gameStatus, legalTargets, moveSafely, pieceNames } from "../chess";
import { playBlackReply, validateChallenge, type Step } from "../lessons";
export function PlayBoard({
  step,
  onSuccess,
  onReset,
}: {
  step?: Step;
  onSuccess?: () => void;
  onReset?: () => void;
}) {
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
  const [selected, setSelected] = useState<Square>();
  const [feedback, setFeedback] = useState("");
  const [hint, setHint] = useState(false);
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState<Square>();
  const [correct, setCorrect] = useState<Square>();
  const [promotion, setPromotion] = useState<{ from: Square; to: Square }>();
  const [confirmNew, setConfirmNew] = useState(false);
  const reset = () => {
    onReset?.();
    setPosition(snapshotGame(new Chess(step?.fen)));
    setSelected(undefined);
    setFeedback("Fresh board. Give it another try.");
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
    setFeedback(step!.success);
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
      setFeedback(
        `That is a legal move, but this challenge asks you to ${step!.task.charAt(0).toLowerCase() + step!.task.slice(1)} Try again.`,
      );
      return;
    }
    const nextGame = restoreGame(position);
    const move =
      result === "illegal" ? null : moveSafely(nextGame, from, to, piece);
    if (!move) {
      setWrong(to);
      setFeedback(
        "That move is not legal. Choose a marked destination; your king must stay safe.",
      );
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
            `Black moved ${reply.from} to ${reply.to}. Your turn: keep looking for checkmate.`,
          );
        }
      }
      if (nextGame.isGameOver())
        setFeedback(`${gameStatus(nextGame)} Try again to find a checkmate.`);
    } else
      setFeedback(
        `${move.color === "w" ? "White" : "Black"} moved ${pieceNames[move.piece]} from ${from} to ${to}${move.captured ? `, capturing a ${pieceNames[move.captured]}` : ""}.`,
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
          `You found ${square}. Look for ${step.square}: file ${step.square[0]}, rank ${step.square[1]}.`,
        );
      }
      return;
    }
    if (game.isGameOver() && (!step || step.mini)) {
      setFeedback("This game has finished. Start a fresh board to play again.");
      return;
    }
    const piece = game.get(square);
    if (piece?.color === game.turn()) {
      setSelected(square === selected ? undefined : square);
      setWrong(undefined);
      setFeedback(
        square === selected
          ? "Selection cleared."
          : `${pieceNames[piece.type]} on ${square} selected. Marked squares show legal moves.`,
      );
      return;
    }
    if (!selected) {
      setWrong(square);
      setFeedback(
        `Choose a ${game.turn() === "w" ? "White" : "Black"} piece first.`,
      );
      return;
    }
    const moves = game
      .moves({ square: selected, verbose: true })
      .filter((m) => m.to === square);
    if (!moves.length) {
      setWrong(square);
      setFeedback(
        `You cannot move from ${selected} to ${square}. Follow the marked squares; pieces cannot leave their king in danger.`,
      );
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
      <section className="play-panel challenge-intro">
        {step ? (
          <>
            <span className="eyebrow">YOUR CHALLENGE</span>
            <h2>{step.title}</h2>
            <p>{step.text}</p>
            <div className="task">
              <span className="tiny-label">TRY THIS</span>
              <strong>{step.task}</strong>
            </div>
          </>
        ) : (
          <>
            <span className="eyebrow">TWO PLAYERS · ONE BOARD</span>
            <h2>A friendly game.</h2>
            <p>
              Choose a colour each, then take turns on this device. White goes
              first. There’s no clock and no computer opponent.
            </p>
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
      />
      <aside className="play-panel play-tools">
        {(!step || step.mini) && (
          <div className="turn-status" aria-live="polite">
            <span
              className={`turn-dot ${game.turn() === "b" ? "black" : ""}`}
            />
            {gameStatus(game)}
          </div>
        )}
        {promotion && (
          <div className="promotion" role="group" aria-label="Choose promotion">
            <h3>What will your pawn become?</h3>
            <div className="promotion-options">
              {(["q", "r", "b", "n"] as const).map((p) => (
                <button
                  key={p}
                  autoFocus={p === "q"}
                  onClick={() => apply(promotion.from, promotion.to, p)}
                >
                  {pieceNames[p][0].toUpperCase() + pieceNames[p].slice(1)}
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
              Cancel promotion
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
          <p>
            {feedback ||
              "Select a square to begin. You can also use Arrow keys, Home/End, and Enter or Space."}
          </p>
        </div>
        <div className="controls">
          {step ? (
            <>
              <button
                className="secondary"
                onClick={() => setHint(!hint)}
                aria-expanded={hint}
              >
                {hint ? "Hide hint" : "A little hint"}
              </button>
              <button className="text-button" onClick={reset}>
                Retry challenge
              </button>
            </>
          ) : (
            <>
              <button
                className="secondary"
                disabled={!game.history().length}
                onClick={() => {
                  const nextGame = restoreGame(position);
                  nextGame.undo();
                  setPosition(snapshotGame(nextGame));
                  setSelected(undefined);
                  setFeedback("Last move undone.");
                  setWrong(undefined);
                  setPromotion(undefined);
                }}
              >
                Undo move
              </button>
              <button
                ref={newGameRef}
                className="text-button"
                onClick={() => setConfirmNew(true)}
              >
                New game
              </button>
            </>
          )}
        </div>
        {hint && step && (
          <p className="hint">
            <strong>A little nudge.</strong> {step.hint}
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
              <span id={`${confirmationId}-title`}>Start a new game?</span>{" "}
              <span id={`${confirmationId}-description`}>
                This board will be cleared.
              </span>
            </p>
            <button className="primary" onClick={reset}>
              Start new game
            </button>
            <button className="text-button" autoFocus onClick={cancelNewGame}>
              Keep playing
            </button>
          </div>
        )}
        <div className="board-key">
          <span>
            <i className="key-selected" /> Selected
          </span>
          <span>
            <i className="key-target" /> Legal move
          </span>
          <span>
            <i className="key-last" /> Last move
          </span>
          <span>
            <b>!</b> Check
          </span>
        </div>
        {!step && (
          <details>
            <summary>Special moves & friendly reminders</summary>
            <p>
              Castling: move your king two squares towards a rook when both have
              not moved, the path is clear, and the king does not cross or enter
              check.
            </p>
            <p>
              En passant: just after a pawn advances two squares past an enemy
              pawn, that enemy pawn may capture it as if it moved one square.
            </p>
            <p>
              Promotion: choose a queen, rook, bishop or knight when a pawn
              reaches the last rank. Checkmate wins; stalemate, repetition, the
              50-move rule and insufficient material are draws.
            </p>
            <p>
              The board stays facing White. Pass the device to your friend after
              each move. Games are not saved when you leave this page.
            </p>
          </details>
        )}
      </aside>
    </div>
  );
}
