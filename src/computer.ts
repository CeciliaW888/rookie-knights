import { chooseMove, type EngineMove, type Level } from "./engine";

type Pending = (move: EngineMove | null) => void;
let worker: Worker | null | undefined;
let nextId = 0;
const pending = new Map<
  number,
  { resolve: Pending; fen: string; level: Level }
>();

function getWorker(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker =
      typeof Worker === "undefined"
        ? null
        : new Worker(new URL("./engine.worker.ts", import.meta.url), {
            type: "module",
          });
  } catch {
    worker = null;
  }
  if (worker) {
    worker.onmessage = ({
      data,
    }: MessageEvent<{ id: number; move: EngineMove | null }>) => {
      pending.get(data.id)?.resolve(data.move);
      pending.delete(data.id);
    };
    // If the worker cannot start, answer everything waiting on the main thread instead.
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      for (const [id, job] of pending) {
        pending.delete(id);
        job.resolve(chooseMove(job.fen, job.level));
      }
    };
  }
  return worker;
}

// Ask for the computer's move. The answer arrives no sooner than minDelayMs, so a child
// sees their own move land first. cancel() drops the answer (undo, new game, leaving).
export function askComputer(
  fen: string,
  level: Level,
  onMove: (move: EngineMove | null) => void,
  minDelayMs = 450,
): () => void {
  let cancelled = false;
  const started = performance.now();
  const deliver = (move: EngineMove | null) => {
    const wait = Math.max(0, minDelayMs - (performance.now() - started));
    setTimeout(() => {
      if (!cancelled) onMove(move);
    }, wait);
  };
  const id = nextId++;
  const active = getWorker();
  if (active) {
    pending.set(id, { resolve: deliver, fen, level });
    active.postMessage({ id, fen, level });
  } else {
    // Yield first so "thinking" paints before the search blocks the thread.
    setTimeout(() => {
      if (!cancelled) deliver(chooseMove(fen, level));
    }, 0);
  }
  return () => {
    cancelled = true;
    pending.delete(id);
  };
}
