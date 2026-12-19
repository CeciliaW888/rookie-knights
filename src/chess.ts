import { Chess, type Square } from "chess.js";
import { strings, type Lang } from "./strings";
export function legalTargets(game: Chess, square: Square) {
  return [
    ...new Set(game.moves({ square, verbose: true }).map((move) => move.to)),
  ];
}
export function moveSafely(
  game: Chess,
  from: Square,
  to: Square,
  promotion = "q",
) {
  try {
    return game.move({ from, to, promotion });
  } catch {
    return null;
  }
}
export function gameStatus(game: Chess, lang: Lang = "en"): string {
  const t = strings[lang].status;
  const side = game.turn();
  if (game.isCheckmate()) return t.checkmate(side === "w" ? "b" : "w");
  if (game.isStalemate()) return t.stalemate;
  if (game.isInsufficientMaterial()) return t.insufficient;
  if (game.isThreefoldRepetition()) return t.repetition;
  if (game.isDraw()) return t.fiftyMoves;
  return t.toMove(side, game.isCheck());
}
