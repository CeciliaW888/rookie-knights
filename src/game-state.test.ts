import { Chess } from "chess.js";
import { expect, it } from "vitest";
import { restoreGame, snapshotGame } from "./game-state";

it("isolates snapshots and retains special-move history through full undo", () => {
  const game = new Chess("4k3/P7/8/3pP3/8/8/8/4K2R w K d6 0 1");
  const initial = game.fen();
  for (const san of ["exd6", "Kd7", "O-O", "Ke6", "a8=N"]) {
    const before = snapshotGame(game);
    Object.freeze(before);
    before.history.forEach(Object.freeze);
    Object.freeze(before.history);
    const next = restoreGame(before);
    next.move(san);
    expect(restoreGame(before).fen()).toBe(game.fen());
    game.move(san);
    expect(snapshotGame(next)).toEqual(snapshotGame(game));
  }
  let position = snapshotGame(game);
  while (position.history.length) {
    const next = restoreGame(position);
    next.undo();
    position = snapshotGame(next);
  }
  expect(position.fen).toBe(initial);
});
