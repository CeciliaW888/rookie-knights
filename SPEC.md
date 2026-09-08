# Rookie Knights: Build Specification

Build a polished, shippable web app for children aged 7–12 who are new to chess.

## Product goal

A child should understand the board, learn how every piece moves, solve guided challenges, and finish a short legal mini-game without adult instruction. It must feel playful and encouraging without becoming noisy, childish, or addictive.

## Release boundary

This is a complete local-first first release, not a platform.

- No accounts, backend, analytics, ads, chat, purchases, or collection of personal data.
- Save progress only in `localStorage` with a clear reset control.
- Desktop, tablet, and true 390px mobile layouts.
- Accessible keyboard interactions, visible focus states, sufficient contrast, and reduced-motion support.
- English copy, Australian spelling where relevant.

## Stack

Use Vite, React, and TypeScript. Inspect `package.json` before importing third-party packages. Install only small, justified dependencies. Prefer `chess.js` for legal chess rules and React state/CSS for interaction. Use Vitest and Testing Library for meaningful logic/component tests. Add Playwright only if practical; browser verification will also be run externally.

## Core experience

Create a named visual identity, "Rookie Knights", with an editorial storybook-meets-chess-club feel. Use warm paper neutrals, charcoal, and one restrained green accent. Do not use purple/blue AI gradients, neon glows, excessive cards, generic dashboard styling, stock photography, or emojis. Use crisp custom SVG/CSS illustrations or chess glyphs rendered deliberately. Use a characterful sans font with robust system fallbacks and avoid runtime dependence on remote fonts.

### App structure

1. **Welcome/home**
   - Explain what chess is in one clear sentence.
   - Show the learning path and progress.
   - Primary action resumes the next lesson.
   - Offer a safe "Free play" mode.

2. **Six progressive lessons**
   - 1: Meet the board: ranks, files, square colours, locating coordinates.
   - 2: Rook and bishop: straight lines versus diagonals.
   - 3: Queen and king: power, one-square king movement, kings cannot move into danger.
   - 4: Knight and pawn: L-shaped jumps, pawn direction/captures, promotion introduction.
   - 5: Capture, check, and checkmate: distinguish each with guided positions.
   - 6: Your first mini-game: play a constrained legal position to a clear win/checkmate goal.
   - Each lesson has a short explanation, an interactive board challenge, immediate specific feedback, hint, retry, and completion moment.
   - Lessons unlock in order. Completed lessons remain replayable.

3. **Interactive board**
   - Correct 8×8 coordinates and orientation.
   - Click/tap to select and move; keyboard-operable squares.
   - Clearly distinguish selected square, legal targets, last move, check, and correct/incorrect feedback without relying only on colour.
   - Responsive, no horizontal overflow.
   - Reusable board and lesson engine rather than six copied implementations.

4. **Free play**
   - Two-player pass-and-play on one device using full legal chess rules.
   - New game and undo controls.
   - Show whose turn it is and states such as check, checkmate, stalemate, and draw.
   - Promotion choice must work.
   - This is not an AI opponent.

5. **Progress and motivation**
   - Progress map rather than points/leaderboards/streak pressure.
   - Earn one tasteful badge/mark per completed lesson.
   - Include a printable or on-screen "Knight's Promise": think before moving, be kind, learn from mistakes.

## Quality requirements

- No fake buttons or dead interactions.
- No console errors or runtime warnings.
- Semantic HTML and useful screen-reader labels.
- Loading, error, and empty/reset states where relevant, without generic spinners.
- Unit tests for lesson progression/local persistence and representative chess challenge validation.
- Tests for free-play legal move enforcement and status calculation.
- `npm run lint`, `npm run test`, and `npm run build` must pass.
- Add a thorough README with run/test/build instructions, feature list, architecture, privacy, and known first-release limits.
- Add a deterministic browser smoke-test script if Playwright is installed.
- Keep source modular and maintainable.

## Execution requirements

Implement the full app now. Run checks repeatedly and fix all failures. Inspect the final UI in a real browser if your tools allow it. Do not stop at scaffolding or a plan. Do not commit; the parent agent will review, test, and commit after verification.
