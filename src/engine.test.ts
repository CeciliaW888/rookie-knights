import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import { chooseMove, LEVELS, MATE, quiescenceScore } from "./engine";

const steady = () => 0.5;
const isLegal = (fen: string, move: ReturnType<typeof chooseMove>) => {
  const game = new Chess(fen);
  try {
    game.move(move!);
    return true;
  } catch {
    return false;
  }
};

describe("computer opponent", () => {
  it("always proposes a legal move, at every level and with any randomness", () => {
    const fens = [
      new Chess().fen(),
      "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
      "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 2",
      "8/P6k/8/8/8/8/8/K7 w - - 0 1",
    ];
    for (const fen of fens)
      for (const random of [() => 0, () => 0.5, () => 0.99])
        expect(isLegal(fen, chooseMove(fen, "gentle", random))).toBe(true);
    for (const level of ["steady", "tricky"] as const)
      for (const fen of fens)
        expect(isLegal(fen, chooseMove(fen, level, steady))).toBe(true);
  }, 30000);
  it("returns nothing when there is no legal move", () => {
    expect(chooseMove("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1", "steady")).toBeNull();
  });
  it("plays a mate in one at every level when not making a random move", () => {
    for (const level of LEVELS)
      expect(
        chooseMove("6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", level, steady),
      ).toMatchObject({ from: "d1", to: "d8" });
  });
  it("promotes a pawn to a queen", () => {
    expect(
      chooseMove("8/P6k/8/8/8/8/8/K7 w - - 0 1", "steady", steady),
    ).toEqual({ from: "a7", to: "a8", promotion: "q" });
  });
  it("takes a free queen and will not give its own queen for a defended pawn", () => {
    expect(
      chooseMove("4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1", "steady", steady),
    ).toMatchObject({ from: "d1", to: "d5" });
    for (const level of ["steady", "tricky"] as const)
      expect(
        chooseMove("4k3/8/2p5/3p4/8/8/8/3QK3 w - - 0 1", level, steady),
      ).not.toMatchObject({ to: "d5" });
  });
  it("stays within its time budget", () => {
    const started = performance.now();
    chooseMove(
      "r2q1rk1/ppp2ppp/2np1n2/2b1p1B1/2B1P1b1/2NP1N2/PPP2PPP/R2Q1RK1 w - - 0 8",
      "tricky",
      steady,
    );
    expect(performance.now() - started).toBeLessThan(2000);
  });
  it("scores checkmate as mate, not material, at the end of the search", () => {
    expect(quiescenceScore("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1")).toBe(-MATE);
  });
  it("makes a side in check answer the check instead of standing pat", () => {
    // Black is up a queen for a knight, but the knight checks the king and forks the
    // queen: Black must move the king and lose the queen, so the score is not good.
    expect(quiescenceScore("q3k3/2N5/8/8/8/8/8/4K3 b - - 0 1")).toBeLessThan(0);
  });
});
