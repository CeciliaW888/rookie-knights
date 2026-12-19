import type { ReactNode } from "react";

import type { Level } from "./engine";

export type Lang = "en" | "zh";
type Colour = "w" | "b";
type PieceType = "k" | "q" | "r" | "b" | "n" | "p";

export type Strings = {
  htmlLang: string;
  documentTitle: string;
  // The language switch names the other language, written in that language.
  switchTo: { short: string; label: string; lang: string };

  pieces: Record<PieceType, string>;
  side: Record<Colour, string>;
  pieceLabel: (colour: Colour, type: PieceType) => string;

  skipLink: string;
  brandHome: string;
  navLabel: string;
  navLearn: string;
  navFree: string;
  navPromise: string;
  headerNote: string;
  storageUnreadable: string;
  storageUnavailable: string;

  heroEyebrow: string;
  heroTitle: ReactNode;
  heroWhat: string;
  heroInvite: string;
  ctaStart: string;
  ctaContinue: string;
  ctaRevisit: string;
  heroAside: ReactNode;
  heroArtLabel: string;
  artNote: ReactNode;
  artLabel: string;

  journeyEyebrow: string;
  journeyTitle: string;
  chaptersExplored: (done: number, total: number) => ReactNode;
  progressLabel: string;
  lessonAria: (number: number, title: string, state: string) => string;
  ariaCompleted: string;
  ariaLocked: string;
  ariaStart: string;
  badgeExplored: string;
  badgeLocked: string;
  badgeStart: string;
  badgeReady: string;
  linkAgain: string;
  linkUpNext: string;
  linkExplore: string;

  freeBannerEyebrow: string;
  freeBannerTitle: string;
  freeBannerText: string;
  freeBannerCta: string;

  backToPath: string;
  chapterOf: (chapter: number, total: number) => string;
  chapterExplored: string;
  challengeOf: (challenge: number, total: number) => string;
  completionEyebrow: string;
  completionFinal: string;
  completionChapter: string;
  nextChapter: string;
  playFriendly: string;
  seeLearningPath: string;
  replayChapter: string;
  gotIt: string;
  nextChallenge: string;
  finishChapter: string;

  freeTableEyebrow: string;
  freePlayTitle: string;
  freePlayMeta: string;

  promisePageEyebrow: string;
  promisePageTitle: ReactNode;
  promisePageText: string;
  printPromise: string;
  promiseEyebrow: string;
  promiseTitle: ReactNode;
  promiseItems: [string, string, string];
  promiseSeal: string;

  footerTagline: string;
  footerPromise: string;
  resetProgress: string;
  footerPrivacy: string;
  resetConfirmLabel: string;
  resetConfirmText: string;
  resetYes: string;
  resetKeep: string;

  challengeEyebrow: string;
  tryThis: string;
  hideText: string;
  showText: string;
  freeIntroEyebrow: string;
  freeIntroTitle: string;
  freeIntroText: string;
  defaultFeedback: string;
  freshBoard: string;
  wrongMove: (task: string) => string;
  illegalMove: string;
  blackReplied: (from: string, to: string) => string;
  tryAgainForMate: (status: string) => string;
  moved: (
    colour: Colour,
    piece: PieceType,
    from: string,
    to: string,
    captured?: PieceType,
  ) => string;
  foundSquare: (found: string, target: string) => string;
  gameFinished: string;
  selectionCleared: string;
  pieceSelected: (piece: PieceType, square: string) => string;
  chooseOwnPiece: (colour: Colour) => string;
  cannotMove: (from: string, to: string) => string;
  choosePromotion: string;
  promotionQuestion: string;
  promotionOption: (piece: PieceType) => string;
  cancelPromotion: string;
  showHint: string;
  hideHint: string;
  retry: string;
  undo: string;
  undone: string;
  newGame: string;
  nudge: string;
  newGameTitle: string;
  newGameDescription: string;
  startNewGame: string;
  keepPlaying: string;
  keySelected: string;
  keyLegal: string;
  keyLast: string;
  keyCheck: string;
  specialSummary: string;
  specialMoves: [string, string, string, string];

  opponentLegend: string;
  opponentFriend: string;
  opponentComputer: string;
  colourLegend: string;
  colourOption: Record<Colour, string>;
  levelLegend: string;
  levelName: Record<Level, string>;
  levelHint: Record<Level, string>;
  settingsSummary: (computer: boolean, colour: Colour, level: Level) => string;
  settingsLocked: string;
  computerIntroEyebrow: string;
  computerIntroText: string;
  computerThinking: string;
  yourMove: (colour: Colour, inCheck: boolean) => string;
  computerMoved: (
    piece: PieceType,
    from: string,
    to: string,
    captured?: PieceType,
  ) => string;
  youMoved: (
    piece: PieceType,
    from: string,
    to: string,
    captured?: PieceType,
  ) => string;
  waitForComputer: string;
  youWin: string;
  computerWins: string;

  boardLabel: (bottom: Colour) => string;
  squareEmpty: string;
  squareLegal: string;
  squareSelected: string;
  squareInCheck: string;
  squareLastMove: string;
  listSeparator: string;
  boardSide: (bottom: Colour) => string;
  boardMotto: string;

  status: {
    checkmate: (winner: Colour) => string;
    stalemate: string;
    insufficient: string;
    repetition: string;
    fiftyMoves: string;
    toMove: (colour: Colour, inCheck: boolean) => string;
  };

  errorTitle: string;
  errorText: string;
  errorReload: string;
};

const enPieces: Record<PieceType, string> = {
  k: "king",
  q: "queen",
  r: "rook",
  b: "bishop",
  n: "knight",
  p: "pawn",
};
const enSide: Record<Colour, string> = { w: "White", b: "Black" };

const en: Strings = {
  htmlLang: "en-AU",
  documentTitle: "Rookie Knights — Your first move starts here",
  switchTo: { short: "中文", label: "切换到中文", lang: "zh-CN" },
  pieces: enPieces,
  side: enSide,
  pieceLabel: (colour, type) => `${enSide[colour]} ${enPieces[type]}`,

  skipLink: "Skip to content",
  brandHome: "Rookie Knights home",
  navLabel: "Main navigation",
  navLearn: "Learn chess",
  navFree: "Free play",
  navPromise: "Our promise",
  headerNote: "SMALL MOVES. BIG DISCOVERIES.",
  storageUnreadable:
    "Saved progress could not be read. You can still play; your learning path starts fresh.",
  storageUnavailable:
    "This browser cannot save progress. You can keep playing, but progress lasts only while this page is open.",

  heroEyebrow: "YOUR CHESS ADVENTURE STARTS HERE",
  heroTitle: (
    <>
      Great things start
      <br />
      with a <em>little move.</em>
    </>
  ),
  heroWhat:
    "Chess is a game for two players who take turns moving pieces to trap the other king.",
  heroInvite:
    "Let’s learn the board, meet the pieces, and find your first checkmate. One thoughtful move at a time.",
  ctaStart: "Let’s make your first move",
  ctaContinue: "Continue your adventure",
  ctaRevisit: "Revisit your final challenge",
  heroAside: (
    <>
      No experience needed.
      <br />
      Just a little curiosity.
    </>
  ),
  heroArtLabel: "An illustrated knight on a chessboard",
  artNote: (
    <>
      A little courage
      <br />
      goes a long way.
    </>
  ),
  artLabel: "MEET YOUR INNER KNIGHT",

  journeyEyebrow: "THE LEARNING PATH",
  journeyTitle: "Six small steps. A whole new game.",
  chaptersExplored: (done, total) => (
    <>
      <strong>{done}</strong> of {total} chapters explored
    </>
  ),
  progressLabel: "Lessons completed",
  lessonAria: (number, title, state) => `${number}. ${title}. ${state}`,
  ariaCompleted: "Completed, replay",
  ariaLocked: "Locked, finish the previous chapter",
  ariaStart: "Start lesson",
  badgeExplored: "✓ EXPLORED",
  badgeLocked: "LOCKED",
  badgeStart: "START HERE",
  badgeReady: "READY",
  linkAgain: "Explore again",
  linkUpNext: "Up next",
  linkExplore: "Let’s explore",

  freeBannerEyebrow: "ROOM TO EXPLORE",
  freeBannerTitle: "A board. A friend. Your move.",
  freeBannerText: "Try what you’ve learnt in a friendly game on one device.",
  freeBannerCta: "Play with a friend",

  backToPath: "← Back to your path",
  chapterOf: (chapter, total) => `CHAPTER 0${chapter} OF 0${total}`,
  chapterExplored: "Chapter explored",
  challengeOf: (challenge, total) => `Challenge ${challenge} of ${total}`,
  completionEyebrow: "A NEW MARK ON YOUR JOURNEY",
  completionFinal:
    "You know the pieces, the rules, and your first checkmate. Keep exploring at your own pace.",
  completionChapter:
    "You’ve explored this chapter. Every thoughtful move helps you learn.",
  nextChapter: "Next chapter →",
  playFriendly: "Play a friendly game →",
  seeLearningPath: "See your learning path",
  replayChapter: "Replay chapter",
  gotIt: "✓ You’ve got it. Ready for the next step?",
  nextChallenge: "Next challenge",
  finishChapter: "Finish chapter",

  freeTableEyebrow: "THE FRIENDLY TABLE",
  freePlayTitle: "Free play",
  freePlayMeta: "No clock · Friend or computer",

  promisePageEyebrow: "MORE THAN A GAME",
  promisePageTitle: (
    <>
      Every knight starts
      <br />
      with a promise.
    </>
  ),
  promisePageText:
    "Chess gives us a place to practise patience, curiosity and kindness. These are the moves that matter most.",
  printPromise: "Print the Knight’s Promise",
  promiseEyebrow: "THE KNIGHT’S PROMISE",
  promiseTitle: (
    <>
      A good player.
      <br />
      An even better friend.
    </>
  ),
  promiseItems: [
    "Think before moving.",
    "Be kind, win or lose.",
    "Learn from mistakes.",
  ],
  promiseSeal: "PLAY FAIR",

  footerTagline: "Made for curious minds. Played with kindness.",
  footerPromise: "Knight’s Promise",
  resetProgress: "Reset progress",
  footerPrivacy:
    "Your learning stays in this browser. No accounts. No tracking.",
  resetConfirmLabel: "Confirm progress reset",
  resetConfirmText:
    "Reset all six chapters and earned marks? You can start again from the first chapter.",
  resetYes: "Yes, reset progress",
  resetKeep: "Keep my progress",

  challengeEyebrow: "YOUR CHALLENGE",
  tryThis: "TRY THIS",
  hideText: "Hide explanation",
  showText: "Show explanation",
  freeIntroEyebrow: "TWO PLAYERS · ONE BOARD",
  freeIntroTitle: "A friendly game.",
  freeIntroText:
    "Choose a colour each, then take turns on this device. White goes first. There’s no clock and no computer opponent.",
  defaultFeedback:
    "Select a square to begin. You can also use Arrow keys, Home/End, and Enter or Space.",
  freshBoard: "Fresh board. Give it another try.",
  wrongMove: (task) =>
    `That is a legal move, but this challenge asks you to ${task.charAt(0).toLowerCase() + task.slice(1)} Try again.`,
  illegalMove:
    "That move is not legal. Choose a marked destination; your king must stay safe.",
  blackReplied: (from, to) =>
    `Black moved ${from} to ${to}. Your turn: keep looking for checkmate.`,
  tryAgainForMate: (status) => `${status} Try again to find a checkmate.`,
  moved: (colour, piece, from, to, captured) =>
    `${enSide[colour]} moved ${enPieces[piece]} from ${from} to ${to}${captured ? `, capturing a ${enPieces[captured]}` : ""}.`,
  foundSquare: (found, target) =>
    `You found ${found}. Look for ${target}: file ${target[0]}, rank ${target[1]}.`,
  gameFinished: "This game has finished. Start a fresh board to play again.",
  selectionCleared: "Selection cleared.",
  pieceSelected: (piece, square) =>
    `${enPieces[piece]} on ${square} selected. Marked squares show legal moves.`,
  chooseOwnPiece: (colour) => `Choose a ${enSide[colour]} piece first.`,
  cannotMove: (from, to) =>
    `You cannot move from ${from} to ${to}. Follow the marked squares; pieces cannot leave their king in danger.`,
  choosePromotion: "Choose promotion",
  promotionQuestion: "What will your pawn become?",
  promotionOption: (piece) =>
    enPieces[piece][0].toUpperCase() + enPieces[piece].slice(1),
  cancelPromotion: "Cancel promotion",
  showHint: "A little hint",
  hideHint: "Hide hint",
  retry: "Retry challenge",
  undo: "Undo move",
  undone: "Last move undone.",
  newGame: "New game",
  nudge: "A little nudge.",
  newGameTitle: "Start a new game?",
  newGameDescription: "This board will be cleared.",
  startNewGame: "Start new game",
  keepPlaying: "Keep playing",
  keySelected: "Selected",
  keyLegal: "Legal move",
  keyLast: "Last move",
  keyCheck: "Check",
  specialSummary: "Special moves & friendly reminders",
  specialMoves: [
    "Castling: move your king two squares towards a rook when both have not moved, the path is clear, and the king does not cross or enter check.",
    "En passant: just after a pawn advances two squares past an enemy pawn, that enemy pawn may capture it as if it moved one square.",
    "Promotion: choose a queen, rook, bishop or knight when a pawn reaches the last rank. Checkmate wins; stalemate, repetition, the 50-move rule and insufficient material are draws.",
    "With a friend, White stays at the bottom: pass the device after each move. Against the computer, your colour is at the bottom. Games are not saved when you leave this page.",
  ],

  opponentLegend: "Play with",
  opponentFriend: "A friend",
  opponentComputer: "The computer",
  colourLegend: "You play",
  colourOption: { w: "White", b: "Black" },
  levelLegend: "Computer level",
  levelName: { gentle: "Gentle", steady: "Steady", tricky: "Tricky" },
  levelHint: {
    gentle: "Makes beginner mistakes. A good place to start.",
    steady: "Thinks two moves ahead and guards its pieces.",
    tricky: "Thinks further ahead. A real challenge.",
  },
  settingsSummary: (computer, colour, level) =>
    computer
      ? `Playing the computer (${en.levelName[level]}) as ${enSide[colour]}.`
      : "Playing with a friend.",
  settingsLocked: "Start a new game to change.",
  computerIntroEyebrow: "YOU · THE COMPUTER",
  computerIntroText:
    "Play against the computer on this device. Pick your colour and level, then make your move. There’s no clock, so take your time.",
  computerThinking: "The computer is thinking…",
  yourMove: (colour, inCheck) =>
    `Your move (${enSide[colour]})${inCheck ? " — your king is in check." : "."}`,
  computerMoved: (piece, from, to, captured) =>
    `The computer moved its ${enPieces[piece]} from ${from} to ${to}${captured ? `, capturing your ${enPieces[captured]}` : ""}.`,
  youMoved: (piece, from, to, captured) =>
    `You moved your ${enPieces[piece]} from ${from} to ${to}${captured ? `, capturing a ${enPieces[captured]}` : ""}.`,
  waitForComputer: "Wait for the computer’s move.",
  youWin: "Checkmate — you win! Well played.",
  computerWins:
    "Checkmate — the computer wins this time. Every game teaches something. Try again?",

  boardLabel: (bottom) =>
    `Chessboard, ${enSide[bottom]} at the bottom. Use Arrow keys to explore, Home and End within a rank, Control+Home and Control+End for board corners, and Enter or Space to select.`,
  squareEmpty: "empty",
  squareLegal: "legal destination",
  squareSelected: "selected",
  squareInCheck: "in check",
  squareLastMove: "last move",
  listSeparator: ", ",
  boardSide: (bottom) => `${enSide[bottom].toUpperCase()}’S SIDE`,
  boardMotto: "Look. Think. Move.",

  status: {
    checkmate: (winner) => `Checkmate — ${enSide[winner]} wins.`,
    stalemate: "Stalemate — a draw. No legal moves, but the king is safe.",
    insufficient: "Draw — neither side has enough pieces to checkmate.",
    repetition: "Draw — the same position appeared three times.",
    fiftyMoves: "Draw — 50 moves without a pawn move or capture.",
    toMove: (colour, inCheck) =>
      `${enSide[colour]} to move${inCheck ? " — your king is in check." : "."}`,
  },

  errorTitle: "Let’s set the board again.",
  errorText:
    "Something interrupted the game. Your saved chapter progress is still in this browser.",
  errorReload: "Reload Rookie Knights",
};

// Simplified Chinese, using the standard mainland names for the pieces: 王 后 车 象 马 兵.
const zhPieces: Record<PieceType, string> = {
  k: "王",
  q: "后",
  r: "车",
  b: "象",
  n: "马",
  p: "兵",
};
const zhSide: Record<Colour, string> = { w: "白方", b: "黑方" };
const zhShortSide: Record<Colour, string> = { w: "白", b: "黑" };

const zh: Strings = {
  htmlLang: "zh-CN",
  documentTitle: "Rookie Knights 新手骑士 — 从第一步开始",
  switchTo: { short: "EN", label: "Switch to English", lang: "en-AU" },
  pieces: zhPieces,
  side: zhSide,
  pieceLabel: (colour, type) => `${zhShortSide[colour]}${zhPieces[type]}`,

  skipLink: "跳到主要内容",
  brandHome: "Rookie Knights 首页",
  navLabel: "主导航",
  navLearn: "学下棋",
  navFree: "自由对弈",
  navPromise: "我们的约定",
  headerNote: "小小一步，大大发现。",
  storageUnreadable:
    "无法读取已保存的进度。你仍然可以继续玩，学习路线会从头开始。",
  storageUnavailable:
    "这个浏览器无法保存进度。你可以继续玩，但关闭页面后进度就没有了。",

  heroEyebrow: "你的国际象棋冒险从这里开始",
  heroTitle: (
    <>
      了不起的旅程，
      <br />从<em>一小步</em>开始。
    </>
  ),
  heroWhat: "国际象棋是两个人轮流走棋的游戏，目标是困住对方的王。",
  heroInvite:
    "一起认识棋盘、结识棋子，再完成你的第一次将死。每一步，都想好再走。",
  ctaStart: "走出你的第一步",
  ctaContinue: "继续你的冒险",
  ctaRevisit: "再挑战一次最后一关",
  heroAside: (
    <>
      不需要任何基础，
      <br />
      只要一点好奇心。
    </>
  ),
  heroArtLabel: "棋盘上的一匹骑士马插画",
  artNote: (
    <>
      一点点勇气，
      <br />
      就能走得很远。
    </>
  ),
  artLabel: "唤醒你心中的骑士",

  journeyEyebrow: "学习路线",
  journeyTitle: "六个小步骤，一个全新的游戏。",
  chaptersExplored: (done, total) => (
    <>
      已探索 <strong>{done}</strong> / {total} 章
    </>
  ),
  progressLabel: "已完成的课程",
  lessonAria: (number, title, state) => `第 ${number} 章：${title}。${state}`,
  ariaCompleted: "已完成，可以重玩",
  ariaLocked: "未解锁，请先完成上一章",
  ariaStart: "开始本课",
  badgeExplored: "✓ 已探索",
  badgeLocked: "未解锁",
  badgeStart: "从这里开始",
  badgeReady: "可以开始",
  linkAgain: "再玩一次",
  linkUpNext: "即将解锁",
  linkExplore: "开始探索",

  freeBannerEyebrow: "自由探索",
  freeBannerTitle: "一张棋盘，一位朋友，轮到你了。",
  freeBannerText: "在同一台设备上和朋友下一盘，试试你学到的本领。",
  freeBannerCta: "和朋友下一盘",

  backToPath: "← 回到学习路线",
  chapterOf: (chapter, total) => `第 ${chapter} 章 · 共 ${total} 章`,
  chapterExplored: "本章已探索",
  challengeOf: (challenge, total) => `挑战 ${challenge} / ${total}`,
  completionEyebrow: "你的旅程又多了一枚徽章",
  completionFinal:
    "你已经认识了所有棋子和规则，还完成了第一次将死。按照自己的节奏继续探索吧。",
  completionChapter: "你完成了这一章。每一步认真思考的棋，都在帮你进步。",
  nextChapter: "下一章 →",
  playFriendly: "下一盘友谊赛 →",
  seeLearningPath: "查看学习路线",
  replayChapter: "重玩本章",
  gotIt: "✓ 做到了！准备好下一步了吗？",
  nextChallenge: "下一个挑战",
  finishChapter: "完成本章",

  freeTableEyebrow: "友谊棋桌",
  freePlayTitle: "自由对弈",
  freePlayMeta: "不计时 · 和朋友或电脑对弈",

  promisePageEyebrow: "不只是一盘棋",
  promisePageTitle: (
    <>
      每一位骑士，
      <br />
      都从一个约定开始。
    </>
  ),
  promisePageText: "下棋让我们练习耐心、好奇心和善意。这些才是最重要的几步棋。",
  printPromise: "打印骑士约定",
  promiseEyebrow: "骑士约定",
  promiseTitle: (
    <>
      做一名好棋手，
      <br />
      更做一个好朋友。
    </>
  ),
  promiseItems: ["想好再走。", "无论输赢，都友善待人。", "从错误中学习。"],
  promiseSeal: "公平对弈",

  footerTagline: "为好奇的头脑而做，用善意来下棋。",
  footerPromise: "骑士约定",
  resetProgress: "重置进度",
  footerPrivacy: "你的学习记录只保存在这个浏览器里。无需账号，不做追踪。",
  resetConfirmLabel: "确认重置进度",
  resetConfirmText: "要清空全部六章和已获得的徽章吗？你可以从第一章重新开始。",
  resetYes: "确定，重置进度",
  resetKeep: "保留我的进度",

  challengeEyebrow: "你的挑战",
  tryThis: "试一试",
  hideText: "收起说明",
  showText: "展开说明",
  freeIntroEyebrow: "两位棋手 · 一张棋盘",
  freeIntroTitle: "来一盘友谊赛。",
  freeIntroText:
    "各选一种颜色，然后在这台设备上轮流走棋。白方先走。不计时，也没有电脑对手。",
  defaultFeedback:
    "点一个格子开始。也可以用方向键、Home/End 键，以及 Enter 或空格键操作。",
  freshBoard: "棋盘已重置，再试一次吧。",
  wrongMove: (task) => `这步棋是合法的，但这个挑战要求你：${task}再试一次。`,
  illegalMove: "这步棋不合法。请选择有标记的格子，并且要保证自己的王安全。",
  blackReplied: (from, to) =>
    `黑方从 ${from} 走到 ${to}。轮到你了：继续寻找将死的机会。`,
  tryAgainForMate: (status) => `${status}再试一次，找到将死的走法。`,
  moved: (colour, piece, from, to, captured) =>
    `${zhSide[colour]}把${zhPieces[piece]}从 ${from} 走到 ${to}${captured ? `，吃掉了对方的${zhPieces[captured]}` : ""}。`,
  foundSquare: (found, target) =>
    `你找到的是 ${found}。请找 ${target}：${target[0]} 列，第 ${target[1]} 行。`,
  gameFinished: "这盘棋已经结束了。重新摆好棋盘再下一盘吧。",
  selectionCleared: "已取消选择。",
  pieceSelected: (piece, square) =>
    `已选中 ${square} 上的${zhPieces[piece]}。有标记的格子就是可以走的地方。`,
  chooseOwnPiece: (colour) => `请先选一个${zhSide[colour]}的棋子。`,
  cannotMove: (from, to) =>
    `不能从 ${from} 走到 ${to}。请沿着有标记的格子走；走棋后不能让自己的王处于危险中。`,
  choosePromotion: "选择升变",
  promotionQuestion: "你的兵要变成什么？",
  promotionOption: (piece) => zhPieces[piece],
  cancelPromotion: "取消升变",
  showHint: "给我一点提示",
  hideHint: "隐藏提示",
  retry: "重新挑战",
  undo: "悔一步",
  undone: "已撤销上一步。",
  newGame: "新的一局",
  nudge: "小提示：",
  newGameTitle: "要开始新的一局吗？",
  newGameDescription: "当前棋盘会被清空。",
  startNewGame: "开始新的一局",
  keepPlaying: "继续下棋",
  keySelected: "已选中",
  keyLegal: "可走的格子",
  keyLast: "上一步",
  keyCheck: "将军",
  specialSummary: "特殊走法和友情提示",
  specialMoves: [
    "王车易位：如果王和车都还没动过，中间没有棋子，而且王不会经过或停在被攻击的格子上，就可以把王朝车的方向走两格。",
    "吃过路兵：如果对方的兵从起点一次走两格，正好停在你的兵旁边，你的兵可以马上像它只走了一格那样把它吃掉。",
    "升变：兵走到最后一行时，可以选择变成后、车、象或马。将死对方就赢了；逼和、三次重复局面、50 回合规则和子力不足都算和棋。",
    "和朋友下棋时，白方始终在下：每走一步就把设备交给对方。和电脑下棋时，你的棋子在下方。离开这个页面后，对局不会被保存。",
  ],

  opponentLegend: "对手",
  opponentFriend: "朋友",
  opponentComputer: "电脑",
  colourLegend: "你执",
  colourOption: { w: "白棋", b: "黑棋" },
  levelLegend: "电脑难度",
  levelName: { gentle: "入门", steady: "进阶", tricky: "挑战" },
  levelHint: {
    gentle: "会犯新手错误，适合刚开始学的你。",
    steady: "会往前想两步，也会保护自己的棋子。",
    tricky: "想得更远，是真正的挑战。",
  },
  settingsSummary: (computer, colour, level) =>
    computer
      ? `正在和电脑（${zh.levelName[level]}）对弈，你执${zh.colourOption[colour]}。`
      : "正在和朋友对弈。",
  settingsLocked: "开始新的一局即可更改。",
  computerIntroEyebrow: "你 · 电脑",
  computerIntroText:
    "在这台设备上和电脑下棋。选好颜色和难度，就可以开始走棋。不计时，慢慢想。",
  computerThinking: "电脑正在思考……",
  yourMove: (colour, inCheck) =>
    `轮到你走棋（${zh.colourOption[colour]}）${inCheck ? "——你的王被将军了！" : "。"}`,
  computerMoved: (piece, from, to, captured) =>
    `电脑把${zhPieces[piece]}从 ${from} 走到 ${to}${captured ? `，吃掉了你的${zhPieces[captured]}` : ""}。`,
  youMoved: (piece, from, to, captured) =>
    `你把${zhPieces[piece]}从 ${from} 走到 ${to}${captured ? `，吃掉了对方的${zhPieces[captured]}` : ""}。`,
  waitForComputer: "请等电脑走完这一步。",
  youWin: "将死！你赢了，下得真好！",
  computerWins: "将死！这次电脑赢了。每一盘棋都能学到东西，再来一盘？",

  boardLabel: (bottom) =>
    `棋盘，${zhSide[bottom]}在下方。用方向键移动，Home 和 End 在同一行内跳转，Ctrl+Home 和 Ctrl+End 跳到棋盘的角，Enter 或空格键选择。`,
  squareEmpty: "空",
  squareLegal: "可以走到这里",
  squareSelected: "已选中",
  squareInCheck: "被将军",
  squareLastMove: "上一步",
  listSeparator: "，",
  boardSide: (bottom) => `${zhSide[bottom]}这一侧`,
  boardMotto: "看一看，想一想，再走棋。",

  status: {
    checkmate: (winner) => `将死！${zhSide[winner]}获胜。`,
    stalemate: "逼和：没有合法的走法，但王没有被将军，算和棋。",
    insufficient: "和棋：双方都没有足够的棋子来将死对方。",
    repetition: "和棋：同一个局面出现了三次。",
    fiftyMoves: "和棋：连续 50 回合没有走兵，也没有吃子。",
    toMove: (colour, inCheck) =>
      `轮到${zhSide[colour]}走棋${inCheck ? "——你的王被将军了！" : "。"}`,
  },

  errorTitle: "我们重新摆一下棋盘吧。",
  errorText: "游戏被意外打断了。你保存的章节进度仍然在这个浏览器里。",
  errorReload: "重新加载 Rookie Knights",
};

export const strings: Record<Lang, Strings> = { en, zh };
