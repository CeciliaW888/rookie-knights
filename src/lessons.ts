import { Chess, type Square } from "chess.js";
import { moveSafely } from "./chess";
import { zhLessonText } from "./lessons-zh";
import type { Lang } from "./strings";
export type Step = {
  title: string;
  text: string;
  task: string;
  hint: string;
  fen: string;
  square?: Square;
  from?: Square;
  to?: Square;
  promotion?: string;
  success: string;
  mini?: boolean;
};
export type Lesson = {
  title: string;
  subtitle: string;
  mark: string;
  steps: Step[];
};
const board = "7k/8/8/8/8/8/8/K7 w - - 0 1";
export const lessons: Lesson[] = [
  {
    title: "Meet the board",
    subtitle: "Every square has an address.",
    mark: "Board explorer",
    steps: [
      {
        title: "A world of 64 squares",
        text: "The board has 8 rows and 8 columns. Light and dark squares take turns. From White’s side, the bottom-right square is light.",
        task: "Find the light square h1.",
        hint: "Follow the bottom row all the way to the right.",
        fen: board,
        square: "h1",
        success:
          "Yes! h1 is light. Keep a light square on your right when setting up.",
      },
      {
        title: "Find your way",
        text: "Files are columns named a–h. Ranks are rows numbered 1–8. Say the file first, then the rank: e4.",
        task: "Find the square e4.",
        hint: "Start at e on the bottom edge, then go up to row 4.",
        fen: board,
        square: "e4",
        success:
          "You found e4: file e, rank 4. Every square has its own address.",
      },
    ],
  },
  {
    title: "Rook & bishop",
    subtitle: "Lines, diagonals, possibilities.",
    mark: "Path finder",
    steps: [
      {
        title: "The straight-line traveller",
        text: "A rook moves any number of squares along a rank or file. It cannot jump over another piece.",
        task: "Move the rook from d4 to d7.",
        hint: "Select the rook on d4, then follow its file upwards to d7.",
        fen: "7k/8/8/8/3R4/8/8/K7 w - - 0 1",
        from: "d4",
        to: "d7",
        success: "A straight journey up the d-file. That’s a rook move.",
      },
      {
        title: "Take the diagonal",
        text: "A bishop moves diagonally, as far as the path is clear. It always stays on the same square colour.",
        task: "Move the bishop from c3 to f6.",
        hint: "Go up one and right one, three times.",
        fen: "8/7k/8/8/8/2B5/8/K7 w - - 0 1",
        from: "c3",
        to: "f6",
        success: "Beautiful diagonal! c3 and f6 are both dark squares.",
      },
    ],
  },
  {
    title: "Queen & king",
    subtitle: "Big moves. Thoughtful steps.",
    mark: "Royal guide",
    steps: [
      {
        title: "Meet the queen",
        text: "The queen combines the rook and bishop: straight lines or diagonals, as far as a clear path allows.",
        task: "Move the queen from d4 to g7.",
        hint: "The queen can follow the diagonal up and right.",
        fen: "8/7k/8/8/3Q4/8/8/K7 w - - 0 1",
        from: "d4",
        to: "g7",
        success: "The queen can travel diagonally, just like a bishop.",
      },
      {
        title: "Keep your king safe",
        text: "The king moves one square in any direction. It may never step into an attacked square. The black rook watches the entire e-file.",
        task: "Move the king from d2 to c3, away from danger.",
        hint: "e2 and e3 are unsafe. c3 is one diagonal step from d2.",
        fen: "4r2k/8/8/8/8/8/3K4/8 w - - 0 1",
        from: "d2",
        to: "c3",
        success:
          "A safe single step. Kings cannot move into check or stand beside the other king.",
      },
    ],
  },
  {
    title: "Knight & pawn",
    subtitle: "Little pieces, special talents.",
    mark: "Clever mover",
    steps: [
      {
        title: "A different kind of leap",
        text: "A knight moves in an L: two squares one way and one sideways. It is the only piece that can jump over pieces.",
        task: "Jump the knight from b1 to c3.",
        hint: "Go two squares up, then one right. The pawns cannot block your knight.",
        fen: "7k/8/8/8/8/8/PPPP4/1N2K3 w - - 0 1",
        from: "b1",
        to: "c3",
        success: "An L-shaped leap, straight over the pawns!",
      },
      {
        title: "Small steps forward",
        text: "White pawns move up the board; Black pawns move down. They move one square straight into an empty square, or two from their starting rank if both squares are clear.",
        task: "Move the pawn from e2 to e4.",
        hint: "This pawn has not moved yet, so it can take two clear steps.",
        fen: "7k/8/8/8/8/8/4P3/K7 w - - 0 1",
        from: "e2",
        to: "e4",
        success:
          "Two squares on its first move. After that, it moves one at a time.",
      },
      {
        title: "A sideways surprise",
        text: "Pawns capture one square diagonally forward, never straight ahead. They cannot move backwards.",
        task: "Capture the black pawn on d5 with your pawn on e4.",
        hint: "Look one square up and left of e4.",
        fen: "7k/8/8/3p4/4P3/8/8/K7 w - - 0 1",
        from: "e4",
        to: "d5",
        success: "That diagonal move captured the black pawn.",
      },
      {
        title: "A pawn’s big moment",
        text: "When a pawn reaches the far end, it must become a queen, rook, bishop or knight. This is called promotion.",
        task: "Move a7 to a8 and promote to a queen.",
        hint: "Choose Queen when the promotion choices appear.",
        fen: "7k/P7/8/8/8/8/8/4K3 w - - 0 1",
        from: "a7",
        to: "a8",
        promotion: "q",
        success: "Your pawn became a queen! Promotion can change a game.",
      },
    ],
  },
  {
    title: "Capture, check & mate",
    subtitle: "Learn what the king is telling you.",
    mark: "King protector",
    steps: [
      {
        title: "Make a capture",
        text: "Capture by moving onto an opponent’s square. Their piece leaves the board. You cannot capture your own pieces, and kings are never captured.",
        task: "Use the rook on d4 to capture the bishop on d6.",
        hint: "The bishop is two squares above the rook.",
        fen: "7k/8/3b4/8/3R4/8/8/K7 w - - 0 1",
        from: "d4",
        to: "d6",
        success: "The bishop leaves the board and your rook takes its square.",
      },
      {
        title: "Check means danger",
        text: "Check means the king is attacked. The player must move the king, block the attack or capture the attacker. Check is not always the end!",
        task: "Move the rook from a2 to h2 to give check.",
        hint: "On h2 the rook looks straight up at the black king.",
        fen: "7k/8/8/8/8/8/R7/K7 w - - 0 1",
        from: "a2",
        to: "h2",
        success:
          "Check! Black can still escape to g8 or g7, so this is not checkmate.",
      },
      {
        title: "When there is no escape",
        text: "Checkmate means the king is in check and has no legal way out. That ends the game. With no legal move but no check, it is stalemate: a draw.",
        task: "Move the queen from f7 to g7 for checkmate.",
        hint: "Your king on g6 protects g7. The queen closes every escape.",
        fen: "7k/5Q2/6K1/8/8/8/8/8 w - - 0 1",
        from: "f7",
        to: "g7",
        success:
          "Checkmate! The queen attacks h8 and your king protects her. Black has no safe escape.",
      },
    ],
  },
  {
    title: "Your first mini-game",
    subtitle: "Bring it all to the board.",
    mark: "Rookie Knight",
    steps: [
      {
        title: "Your first finish",
        text: "You are White. Your two rooks can work like a ladder: one guards a rank while the other moves higher. All legal moves are available. Black makes the same simple legal reply whenever you replay the same position.",
        task: "Guide the black king to the edge, then give checkmate with your two rooks. A four-turn route is available. Keep your rooks out of the king’s reach.",
        hint: "Try this ladder: g1 to g5 (Black goes to d6), h2 to h6 (Black goes to c7), g5 to g7 (Black goes to b8), then h6 to h8: checkmate! If you took another route, retry to follow this one.",
        fen: "8/8/4k3/8/8/8/7R/4K1R1 w - - 0 1",
        mini: true,
        success:
          "Checkmate! Your rooks worked together to close every escape. You played your first mini-game. Welcome to the club!",
      },
    ],
  },
];
export const LESSON_COUNT = lessons.length;

// Same positions and answers in every language; only the words change.
const zhLessons: Lesson[] = lessons.map((lesson, i) => {
  const text = zhLessonText[i];
  return {
    ...lesson,
    title: text.title,
    subtitle: text.subtitle,
    mark: text.mark,
    steps: lesson.steps.map((step, j) => ({ ...step, ...text.steps[j] })),
  };
});
export function lessonsFor(lang: Lang): Lesson[] {
  return lang === "zh" ? zhLessons : lessons;
}

// Probe a move without changing the live game. chess.js remains the legality authority.
export function validateChallenge(
  step: Step,
  game: Chess,
  from: Square,
  to: Square,
  promotion = "q",
): "illegal" | "wrong" | "continue" | "complete" {
  const probe = new Chess(game.fen());
  if (!moveSafely(probe, from, to, promotion)) return "illegal";
  if (step.mini)
    return probe.isCheckmate() && game.turn() === "w" ? "complete" : "continue";
  return from === step.from &&
    to === step.to &&
    (!step.promotion || step.promotion === promotion)
    ? "complete"
    : "wrong";
}

// A stable coordinate ordering makes practice repeatable, without pretending to be a chess AI.
export function playBlackReply(game: Chess) {
  if (game.turn() !== "b" || game.isGameOver()) return null;
  const reply = game
    .moves({ verbose: true })
    .sort((a, b) => (a.lan < b.lan ? -1 : a.lan > b.lan ? 1 : 0))[0];
  return reply ? moveSafely(game, reply.from, reply.to, reply.promotion) : null;
}
