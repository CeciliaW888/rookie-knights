# Rookie Knights

**[Play Rookie Knights](https://ceciliaw888.github.io/rookie-knights/)**

Play in your browser. No installation or account needed.

A complete local-first introduction to chess for children aged 7–12, in English and Simplified Chinese (简体中文). Six guided chapters take a learner from finding a square to delivering a legal checkmate. A quiet, editorial chess-club identity uses warm paper, charcoal, green, custom SVG artwork and local system fonts.

## Run locally

Requires Node.js 22.12+ (or a supported newer release) and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. No environment variables, API keys, accounts or services are required.

```sh
npm run lint       # ESLint and React Hooks rules
npm run test       # Vitest + Testing Library, non-watch mode
npm run build      # TypeScript validation + production assets in dist/
npm run preview    # Serve the production build locally
```

Serve `dist/` on any static host. Navigation uses React state, so there are no server-side route rewrites to configure.

## Browser verification

```sh
npx playwright install chromium
npm run smoke
```

The deterministic Playwright suite builds and serves the production app on port 4173. It runs at desktop (1440px), tablet (820px) and mobile (390px), completes every chapter, runs a Chinese-language journey (switch, lesson, reload, free play), checks persisted progress after reload, plays a legal checkmate in free play, plays the computer as White and Black (through the real Web Worker), undoes a move, resets progress, and checks keyboard interaction and retry behaviour. It also checks horizontal overflow and browser errors. Screenshots are written to the ignored `test-results/` directory. Browser downloads are development tools; they are not included in the app.

## Features

- A six-chapter progress map with sequential unlocking, replayable completed chapters and one earned mark per chapter.
- Fourteen guided challenges: board orientation and coordinates; rook and bishop; queen and safe king moves; knight jumps, pawn advances, captures and promotion; capture, check, checkmate; a playable constrained two-rook mini-game.
- Each challenge includes a short explanation, actionable objective, specific feedback, a toggleable hint, retry, and a completion step.
- Mini-game: play White to checkmate Black. Black gives deterministic legal replies. The initial position has no mate-in-one. A hinted four-turn rook ladder includes three Black replies before checkmate; other legal routes can be explored, and a drawn finish invites retry.
- Play the computer in free play: choose White or Black and one of three levels. Gentle looks one move ahead and makes beginner mistakes on purpose; steady looks two moves ahead and checks captures; tricky looks up to three moves ahead within about a second. The engine is a small built-in search (no extra dependency, works offline) running in a Web Worker so the page stays responsive, with a main-thread fallback. It only plays moves chess.js generated, and chess.js re-checks every move. Playing Black flips the board. Undo takes back the computer's reply and your move together; settings lock once you have moved until the game ends or a new one starts.
- Full legal two-player pass-and-play with turns, check, checkmate, stalemate, repetition, insufficient material, the 50-move rule, castling, en passant, all four promotion choices, undo and confirmed new game.
- Click/tap and keyboard-operable board: one square is in the Tab sequence, arrow keys explore without wrapping at edges, Home/End move along a rank, Control+Home/End reach board corners, and Enter/Space selects. Tab leaves the board; re-entry returns to the last focused square. Every square has coordinates and piece information in its accessible name.
- Distinct outlines, target dots/rings, dashed last-move borders, and check/correct/incorrect symbols supplement colour. Status feedback is announced live.
- A "Hide explanation" toggle on every challenge and in free play collapses the explanations, board key and notes so the board stays in view. The task line always stays visible, and the choice lasts for the visit.
- Tablet portrait (e.g. iPad) stacks the challenge, board and feedback in one centred column with a board up to 640px (about 79px squares), instead of squeezing it beside the text. Landscape keeps the side-by-side layout.
- Responsive desktop, tablet and narrow mobile layouts, visible focus styles, skip link, semantic headings and reduced-motion support.
- On-screen and printable Knight’s Promise.
- English and Simplified Chinese. The header switch (中文 / EN) changes every screen, lesson, hint, feedback message, game status and screen-reader label without losing your place: a half-solved challenge stays solved and its feedback re-renders in the new language. First visits follow the browser language; the choice is then remembered. Chinese uses the standard piece names 王 后 车 象 马 兵, keeps a–h / 1–8 coordinates, and gets CJK font fallbacks and adjusted heading spacing.
- Local progress persistence, confirmed reset, corrupt/unavailable storage messaging and an application error boundary.

## Architecture

- `src/App.tsx`: navigation, learning map, progress ownership, language state, chapter completion and promise.
- `src/lessons.ts`: declarative chapter and challenge data, initial FEN positions and challenge validation. `lessonsFor(lang)` overlays translated text on the same positions and answers.
- `src/lessons-zh.ts`: Simplified Chinese lesson text, in the same order as `lessons.ts`.
- `src/strings.tsx`: every interface string for English and Chinese, type-checked so neither language can miss a key.
- `src/language.ts`: language context, browser-language detection and saved preference.
- `src/components/Board.tsx`: shared 8×8 board rendering, annotations and keyboard focus movement. White is always at the bottom, a1 is dark and h1 is light.
- `src/components/PlayBoard.tsx`: shared challenge/free-play controller, selection, legal targets, promotion, feedback, reset and undo.
- `src/engine.ts`: the computer opponent (alpha-beta search with capture quiescence, material and piece-square evaluation, per-level depth, time budget and randomness). `src/engine.worker.ts` runs it off the main thread; `src/computer.ts` talks to the worker and falls back to the main thread if workers are unavailable.
- `src/chess.ts`: chess.js adapters for legal moves and terminal status descriptions. chess.js is the single authority for move legality; invalid moves never alter the position.
- `src/progress.ts`: versioned persistence schema and sequential progression. Only a contiguous prefix of valid chapter IDs is restored.
- `src/styles.css`: responsive visual system and print rules. There are no runtime remote fonts or images.
- `src/*.test.*`: progression/persistence, every guided solution, illegal moves, king safety, chess statuses, special moves and user journeys.
- `tests/smoke.spec.ts`: real Chromium end-to-end smoke tests.

Runtime dependencies are limited to React, React DOM and chess.js. Vite/TypeScript, ESLint, Vitest/Testing Library, Playwright and Prettier are development tools. To format source: `npx prettier --write src tests *.ts *.js *.json index.html README.md`.

## Privacy and storage

The app makes no application network requests and has no backend, analytics, advertising, chat, purchases or personal-data collection. Assets are served by the host itself. Only completed chapter IDs are stored, under `rookie-knights-progress-v1` in localStorage, plus the chosen language (`en` or `zh`) under `rookie-knights-language-v1`. The reset control replaces that record with an empty progress list and does not touch other sites’ or apps’ storage. If storage is blocked or full, learning remains available in memory with a clear notice.

## First-release limits

- English (Australian spelling) and Simplified Chinese only. No Traditional Chinese yet; Taiwan and Hong Kong browsers get Simplified Chinese. No account synchronisation or cross-device progress.
- Chapter progress saves on “Finish chapter”; partial challenge progress and free-play games are not saved. Leaving a game or refreshing starts a fresh board.
- The computer opponent is a teaching aid, not a strong engine: even “tricky” plays roughly at a casual club beginner’s level and does not know openings or endgame technique. Its strength also depends on device speed, because it searches within a time budget. There is no clock or online opponent. The mini-game’s automatic legal reply is separate and fully deterministic.
- The mini-game starts from a small endgame, not a complete opening. The lessons introduce the core moves; special moves are available in free play and explained in its reminders.
- Draw conditions supported by chess.js are adjudicated automatically rather than using tournament claim procedures. There is no resignation or draw-offer workflow.
- Piece glyph appearance varies slightly with installed system symbol fonts. Every piece also has an explicit accessible name.
- The browser suite targets Chromium; Safari/Firefox and physical assistive technology have not been separately certified.
- No service worker/offline-install package. Once loaded, interaction needs no server, but a cold visit still requires the static files.

No commits are made by the implementation workflow.
