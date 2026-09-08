import { Chess, type Square } from "chess.js";
export const pieceNames: Record<string, string> = {
  k: "king",
  q: "queen",
  r: "rook",
  b: "bishop",
  n: "knight",
  p: "pawn",
};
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
export function gameStatus(game: Chess): string {
  const side = game.turn() === "w" ? "White" : "Black";
  if (game.isCheckmate())
    return `Checkmate — ${side === "White" ? "Black" : "White"} wins.`;
  if (game.isStalemate())
    return "Stalemate — a draw. No legal moves, but the king is safe.";
  if (game.isInsufficientMaterial())
    return "Draw — neither side has enough pieces to checkmate.";
  if (game.isThreefoldRepetition())
    return "Draw — the same position appeared three times.";
  if (game.isDraw()) return "Draw — 50 moves without a pawn move or capture.";
  return `${side} to move${game.isCheck() ? " — your king is in check." : "."}`;
}
