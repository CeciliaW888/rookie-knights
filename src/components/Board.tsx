import { useRef, useState } from "react";
import type { Chess, Square } from "chess.js";
import { useStrings } from "../language";
const glyphs: Record<string, string> = {
  k: "♚",
  q: "♛",
  r: "♜",
  b: "♝",
  n: "♞",
  p: "♟",
};
export function Board({
  game,
  selected,
  targets = [],
  last = [],
  onSquare,
  disabled = false,
  correct,
  incorrect,
}: {
  game: Chess;
  selected?: Square;
  targets?: Square[];
  last?: Square[];
  onSquare: (s: Square) => void;
  disabled?: boolean;
  correct?: Square;
  incorrect?: Square;
}) {
  const t = useStrings();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div className="board-wrap">
      <div className="board" role="grid" aria-label={t.boardLabel}>
        {Array.from({ length: 8 }, (_, row) => (
          <div role="row" className="board-row" key={row}>
            {Array.from({ length: 8 }, (_, column) => {
              const i = row * 8 + column;
              const rank = 8 - Math.floor(i / 8),
                file = i % 8,
                square = `${"abcdefgh"[file]}${rank}` as Square,
                piece = game.get(square),
                target = targets.includes(square),
                check =
                  piece?.type === "k" &&
                  piece.color === game.turn() &&
                  game.isCheck();
              return (
                <div role="gridcell" className="board-cell" key={square}>
                  <button
                    data-square={square}
                    tabIndex={i === active ? 0 : -1}
                    onFocus={() => setActive(i)}
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    className={`square ${(rank + file) % 2 === 0 ? "light" : "dark"} ${selected === square ? "selected" : ""} ${last.includes(square) ? "last" : ""} ${check ? "check" : ""} ${correct === square ? "correct" : ""} ${incorrect === square ? "incorrect" : ""}`}
                    aria-label={[
                      square,
                      piece
                        ? t.pieceLabel(piece.color, piece.type)
                        : t.squareEmpty,
                      target && t.squareLegal,
                      selected === square && t.squareSelected,
                      check && t.squareInCheck,
                      last.includes(square) && t.squareLastMove,
                    ]
                      .filter(Boolean)
                      .join(t.listSeparator)}
                    aria-pressed={selected === square}
                    aria-disabled={disabled}
                    onClick={() => {
                      setActive(i);
                      refs.current[i]?.focus();
                      if (!disabled) onSquare(square);
                    }}
                    onKeyDown={(e) => {
                      let next = i;
                      switch (e.key) {
                        case "ArrowUp":
                          next = Math.max(0, row - 1) * 8 + file;
                          break;
                        case "ArrowDown":
                          next = Math.min(7, row + 1) * 8 + file;
                          break;
                        case "ArrowLeft":
                          next = row * 8 + Math.max(0, file - 1);
                          break;
                        case "ArrowRight":
                          next = row * 8 + Math.min(7, file + 1);
                          break;
                        case "Home":
                          next = e.ctrlKey ? 0 : row * 8;
                          break;
                        case "End":
                          next = e.ctrlKey ? 63 : row * 8 + 7;
                          break;
                        default:
                          return;
                      }
                      e.preventDefault();
                      refs.current[next]?.focus();
                    }}
                  >
                    {file === 0 && (
                      <span className="rank" aria-hidden="true">
                        {rank}
                      </span>
                    )}
                    {rank === 1 && (
                      <span className="file" aria-hidden="true">
                        {"abcdefgh"[file]}
                      </span>
                    )}
                    {piece && (
                      <span
                        aria-hidden="true"
                        className={`piece ${piece.color === "w" ? "white-piece" : "black-piece"}`}
                      >
                        {glyphs[piece.type]}
                      </span>
                    )}
                    {target && (
                      <span
                        className={`target ${piece ? "capture-target" : ""}`}
                        aria-hidden="true"
                      />
                    )}
                    {check && (
                      <span className="square-symbol" aria-hidden="true">
                        !
                      </span>
                    )}
                    {correct === square && (
                      <span className="square-symbol" aria-hidden="true">
                        ✓
                      </span>
                    )}
                    {incorrect === square && (
                      <span className="square-symbol" aria-hidden="true">
                        ×
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="board-caption">
        <span>{t.boardSide}</span>
        <span>{t.boardMotto}</span>
      </div>
    </div>
  );
}
