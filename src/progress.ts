import { LESSON_COUNT } from "./lessons";
export const STORAGE_KEY = "rookie-knights-progress-v1";
export type Progress = { completed: number[] };
export const emptyProgress = (): Progress => ({ completed: [] });
export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  const value: unknown = JSON.parse(raw);
  if (
    !value ||
    typeof value !== "object" ||
    !("completed" in value) ||
    !Array.isArray(value.completed)
  )
    throw new Error("Invalid progress");
  const completed: number[] = [];
  for (let i = 0; i < LESSON_COUNT; i++) {
    if (value.completed.includes(i)) completed.push(i);
    else break;
  }
  return { completed };
}
export function completeLesson(progress: Progress, id: number): Progress {
  return Number.isInteger(id) &&
    id >= 0 &&
    id < LESSON_COUNT &&
    id <= progress.completed.length
    ? {
        completed: Array.from(new Set([...progress.completed, id])).sort(
          (a, b) => a - b,
        ),
      }
    : progress;
}
export function saveProgress(
  progress: Progress,
  storage: Pick<Storage, "setItem"> = localStorage,
) {
  storage.setItem(STORAGE_KEY, JSON.stringify(progress));
}
