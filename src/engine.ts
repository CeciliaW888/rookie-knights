import { Chess, type Move, type Square } from "chess.js";

// A small teaching opponent, not a strong engine. chess.js stays the only rules authority:
// the search only ever plays moves chess.js generated, and the caller re-validates the result.
export type Level = "gentle" | "steady" | "tricky";
export const LEVELS: readonly Level[] = ["gentle", "steady", "tricky"];
export type EngineMove = { from: Square; to: Square; promotion?: string };

const VALUE: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};
// Piece-square tables from White's side, a8 first (simplified evaluation function).
// prettier-ignore
const PST: Record<string, number[]> = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
      0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
      -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
      -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
      -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
      0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
      -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
};
const MATE = 100000;

// Score from the point of view of the side to move.
function evaluate(game: Chess): number {
  let score = 0;
  const board = game.board();
  for (let row = 0; row < 8; row++)
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (!piece) continue;
      const index = piece.color === "w" ? row * 8 + col : (7 - row) * 8 + col;
      const value = VALUE[piece.type] + PST[piece.type][index];
      score += piece.color === "w" ? value : -value;
    }
  return game.turn() === "w" ? score : -score;
}

// Captures of valuable pieces by cheap ones first: alpha-beta prunes far more.
function order(moves: Move[]): Move[] {
  const rank = (m: Move) =>
    (m.captured ? 10 * VALUE[m.captured] - VALUE[m.piece] + 10000 : 0) +
    (m.promotion ? VALUE[m.promotion] : 0);
  return moves.sort((a, b) => rank(b) - rank(a));
}

type Search = { nodes: number; deadline: number; stopped: boolean };

// Capture search at the end of the main search, so positions are judged after the
// exchanges settle. A side in check cannot "stand pat": it must answer the check.
function quiesce(
  game: Chess,
  alpha: number,
  beta: number,
  depth: number,
  ply: number,
  s: Search,
): number {
  if ((++s.nodes & 255) === 0 && performance.now() > s.deadline)
    s.stopped = true;
  if (s.stopped) return 0;
  const moves = game.moves({ verbose: true });
  const inCheck = game.inCheck();
  if (!moves.length) return inCheck ? -MATE + ply : 0;
  if (inCheck && depth > 0) {
    for (const move of order(moves)) {
      game.move(move.san);
      const score = -quiesce(game, -beta, -alpha, depth - 1, ply + 1, s);
      game.undo();
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }
  const stand = evaluate(game);
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (depth === 0) return alpha;
  for (const move of order(moves.filter((m) => m.captured || m.promotion))) {
    game.move(move.san);
    const score = -quiesce(game, -beta, -alpha, depth - 1, ply + 1, s);
    game.undo();
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

// Exposed for tests: the capture-search score for the side to move.
export function quiescenceScore(fen: string): number {
  const s: Search = { nodes: 0, deadline: Infinity, stopped: false };
  return quiesce(new Chess(fen), -MATE, MATE, 4, 0, s);
}
export { MATE };

function negamax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  ply: number,
  s: Search,
): number {
  if ((++s.nodes & 255) === 0 && performance.now() > s.deadline)
    s.stopped = true;
  if (s.stopped) return 0;
  const moves = game.moves({ verbose: true });
  if (!moves.length) return game.inCheck() ? -MATE + ply : 0;
  if (depth === 0) return quiesce(game, alpha, beta, 4, ply, s);
  for (const move of order(moves)) {
    game.move(move.san);
    const score = -negamax(game, depth - 1, -beta, -alpha, ply + 1, s);
    game.undo();
    if (s.stopped) return 0;
    if (score >= beta) return beta;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

const SETTINGS: Record<
  Level,
  { depth: number; margin: number; randomChance: number; budgetMs: number }
> = {
  // Looks one move ahead with no capture check, and often picks loosely: it hangs pieces.
  gentle: { depth: 1, margin: 220, randomChance: 0.25, budgetMs: 300 },
  // Two moves plus captures: does not give pieces away cheaply.
  steady: { depth: 2, margin: 25, randomChance: 0, budgetMs: 600 },
  // Up to three moves plus captures, within a time budget.
  tricky: { depth: 3, margin: 12, randomChance: 0, budgetMs: 900 },
};

export function chooseMove(
  fen: string,
  level: Level,
  random: () => number = Math.random,
): EngineMove | null {
  const game = new Chess(fen);
  const moves = game.moves({ verbose: true });
  if (!moves.length) return null;
  const pick = (m: Move): EngineMove => ({
    from: m.from,
    to: m.to,
    promotion: m.promotion,
  });
  const settings = SETTINGS[level];
  if (random() < settings.randomChance)
    return pick(moves[Math.floor(random() * moves.length)]);

  const s: Search = {
    nodes: 0,
    deadline: performance.now() + settings.budgetMs,
    stopped: false,
  };
  let scored = order(moves).map((move) => ({ move, score: 0 }));
  // Iterative deepening: a finished shallower search is kept if time runs out.
  for (let depth = 1; depth <= settings.depth; depth++) {
    const next: { move: Move; score: number }[] = [];
    for (const { move } of scored) {
      game.move(move.san);
      const score =
        level === "gentle"
          ? game.isCheckmate()
            ? MATE
            : -evaluate(game)
          : -negamax(game, depth - 1, -MATE, MATE, 1, s);
      game.undo();
      if (s.stopped) break;
      next.push({ move, score });
    }
    if (s.stopped) {
      // Out of time: keep the last finished depth, or a partial first pass.
      if (depth === 1 && next.length)
        scored = next.sort((a, b) => b.score - a.score);
      break;
    }
    scored = next.sort((a, b) => b.score - a.score);
    if (scored[0].score > MATE / 2) break; // found a mate
  }
  // An unstoppable promotion scores the same now or later, so the search could put it
  // off forever. A small bonus makes it promote straight away.
  scored = scored
    .map(({ move, score }) => ({
      move,
      score: move.promotion === "q" ? score + 60 : score,
    }))
    .sort((a, b) => b.score - a.score);
  // A found mate is always played; otherwise pick among moves close to the best.
  const best = scored[0].score;
  const near = scored.filter(
    ({ score }) => score >= best - (best > MATE / 2 ? 0 : settings.margin),
  );
  return pick(near[Math.floor(random() * near.length)].move);
}
