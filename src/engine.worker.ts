import { chooseMove, type Level } from "./engine";

// Runs the search off the main thread so the page stays responsive while the computer thinks.
type Request = { id: number; fen: string; level: Level };
const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Request>) => void) | null;
  postMessage: (message: unknown) => void;
};
scope.onmessage = ({ data }) => {
  scope.postMessage({ id: data.id, move: chooseMove(data.fen, data.level) });
};
