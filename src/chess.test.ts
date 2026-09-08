import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { gameStatus, moveSafely, legalTargets } from "./chess";
import { lessons, validateChallenge, playBlackReply } from "./lessons";
describe("guided positions", () => {
  for (const lesson of lessons)
    for (const step of lesson.steps) {
      it(`solves ${step.title}`, () => {
        const game = new Chess(step.fen);
        const opponent = new Chess(step.fen.replace(" w ", " b "));
        expect(opponent.isCheck()).toBe(false);
        if (step.square) {
          expect(step.square).toMatch(/^[a-h][1-8]$/);
          return;
        }
        if (step.mini) {
          expect(game.moves().some((move) => move.endsWith("#"))).toBe(false);
          return;
        }
        expect(
          validateChallenge(step, game, step.from!, step.to!, step.promotion),
        ).toBe("complete");
        expect(game.get(step.from!)).toBeTruthy();
      });
    }
  it("rejects a legal move that does not solve the task", () => {
    expect(
      validateChallenge(
        lessons[1].steps[0],
        new Chess(lessons[1].steps[0].fen),
        "d4",
        "d5",
      ),
    ).toBe("wrong");
  });
  it("prevents a king stepping into danger", () => {
    const g = new Chess(lessons[2].steps[1].fen);
    expect(moveSafely(g, "d2", "e2")).toBeNull();
  });
});
describe("free play rules", () => {
  it("enforces turns and rejects illegal moves without changing the board", () => {
    const g = new Chess(),
      fen = g.fen();
    expect(moveSafely(g, "e2", "e5")).toBeNull();
    expect(moveSafely(g, "e7", "e5")).toBeNull();
    expect(g.fen()).toBe(fen);
    expect(legalTargets(g, "e2")).toEqual(expect.arrayContaining(["e3", "e4"]));
    expect(moveSafely(g, "e2", "e4")).toBeTruthy();
    expect(gameStatus(g)).toBe("Black to move.");
    g.undo();
    expect(g.fen()).toBe(fen);
  });
  it("detects check and checkmate", () => {
    const g = new Chess();
    ["f3", "e5", "g4", "Qh4#"].forEach((m) => g.move(m));
    expect(gameStatus(g)).toBe("Checkmate — Black wins.");
    const check = new Chess(lessons[4].steps[1].fen);
    check.move({ from: "a2", to: "h2" });
    expect(gameStatus(check)).toContain("in check");
  });
  it("detects stalemate and insufficient material", () => {
    expect(gameStatus(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"))).toContain(
      "Stalemate",
    );
    expect(gameStatus(new Chess("7k/8/6K1/8/8/8/8/8 w - - 0 1"))).toContain(
      "enough pieces",
    );
  });
  it("supports each promotion choice", () => {
    for (const piece of ["q", "r", "b", "n"]) {
      const g = new Chess(lessons[3].steps[3].fen);
      expect(moveSafely(g, "a7", "a8", piece)).toBeTruthy();
      expect(g.get("a8")?.type).toBe(piece);
    }
  });
  it("supports castling and en passant", () => {
    const g = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    expect(moveSafely(g, "e1", "g1")).toBeTruthy();
    expect(g.get("f1")?.type).toBe("r");
    const e = new Chess();
    ["e4", "a6", "e5", "d5"].forEach((m) => e.move(m));
    expect(moveSafely(e, "e5", "d6")?.isEnPassant()).toBe(true);
    expect(e.get("d5")).toBeUndefined();
  });
  it("detects repetition and 50-move draws", () => {
    const g = new Chess();
    ["Nf3", "Nf6", "Ng1", "Ng8", "Nf3", "Nf6", "Ng1", "Ng8"].forEach((m) =>
      g.move(m),
    );
    expect(gameStatus(g)).toContain("three times");
    expect(gameStatus(new Chess("7k/8/6K1/8/8/8/R7/8 w - - 100 80"))).toContain(
      "50 moves",
    );
  });
});

describe("canonical challenge validation", () => {
  it("rejects illegal moves even when the task coordinates match, without mutation", () => {
    const step = { ...lessons[2].steps[1], to: "e2" as const };
    const game = new Chess(step.fen),
      before = game.fen();
    expect(validateChallenge(step, game, "d2", "e2")).toBe("illegal");
    expect(game.fen()).toBe(before);
  });
  it("checks promotion choice before completing a lesson", () => {
    const step = lessons[3].steps[3],
      game = new Chess(step.fen);
    expect(validateChallenge(step, game, "a7", "a8", "n")).toBe("wrong");
    expect(validateChallenge(step, game, "a7", "a8", "q")).toBe("complete");
    expect(game.fen()).toBe(step.fen);
  });
  it("plays a repeatable four-turn mini-game with three legal Black replies", () => {
    const step = lessons[5].steps[0];
    for (let replay = 0; replay < 2; replay++) {
      const game = new Chess(step.fen);
      const route = [
        ["g1", "g5", "d6"],
        ["h2", "h6", "c7"],
        ["g5", "g7", "b8"],
        ["h6", "h8", null],
      ] as const;
      for (const [from, to, replyTo] of route) {
        const before = game.fen();
        expect(validateChallenge(step, game, from, to)).toBe(
          replyTo ? "continue" : "complete",
        );
        expect(game.fen()).toBe(before);
        expect(moveSafely(game, from, to)).not.toBeNull();
        const legalReplies = game.moves({ verbose: true }).map((m) => m.lan);
        const reply = playBlackReply(game);
        if (replyTo) {
          expect(reply?.to).toBe(replyTo);
          expect(legalReplies).toContain(reply?.lan);
          expect(game.turn()).toBe("w");
          expect(game.isGameOver()).toBe(false);
        } else {
          expect(reply).toBeNull();
          expect(game.isCheckmate()).toBe(true);
        }
      }
      expect(game.history()).toHaveLength(7);
    }
  });
  it("does not complete a drawn mini-game or reply after it ends", () => {
    const game = new Chess("7k/8/6K1/8/5Q2/8/8/8 w - - 0 1");
    expect(validateChallenge(lessons[5].steps[0], game, "f4", "f7")).toBe(
      "continue",
    );
    game.move("Qf7");
    expect(game.isStalemate()).toBe(true);
    expect(playBlackReply(game)).toBeNull();
  });
});
