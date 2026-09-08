import { Chess, type Move } from "chess.js";

export type GameSnapshot = Readonly<{
  fen: string;
  history: readonly Readonly<Pick<Move, "before" | "san" | "from" | "to">>[];
}>;

export function snapshotGame(game: Chess): GameSnapshot {
  return {
    fen: game.fen(),
    history: game
      .history({ verbose: true })
      .map(({ before, san, from, to }) => ({
        before,
        san,
        from,
        to,
      })),
  };
}

// Replay the history: loading only the final FEN loses undo and repetition draws.
// Each caller owns a fresh engine and cannot mutate the React snapshot.
export function restoreGame(position: GameSnapshot): Chess {
  const game = new Chess(position.history[0]?.before ?? position.fen);
  for (const move of position.history) game.move(move.san);
  return game;
}
