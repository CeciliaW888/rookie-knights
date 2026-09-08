import { LESSON_COUNT } from "./lessons";
import { describe, it, expect } from "vitest";
import {
  completeLesson,
  emptyProgress,
  parseProgress,
  saveProgress,
  STORAGE_KEY,
} from "./progress";
describe("local progress", () => {
  it("begins empty and unlocks chapters in order", () => {
    expect(parseProgress(null)).toEqual({ completed: [] });
    expect(completeLesson(emptyProgress(), 2)).toEqual({ completed: [] });
    let p = emptyProgress();
    for (let i = 0; i < 6; i++) p = completeLesson(p, i);
    expect(p.completed).toEqual([0, 1, 2, 3, 4, 5]);
    expect(completeLesson(p, 5)).toEqual(p);
  });
  it("round trips through local storage", () => {
    saveProgress({ completed: [0, 1] });
    expect(parseProgress(localStorage.getItem(STORAGE_KEY))).toEqual({
      completed: [0, 1],
    });
  });
  it("rejects corrupt data and keeps only consecutive valid completions", () => {
    expect(() => parseProgress("{bad")).toThrow();
    expect(() => parseProgress('{"completed":"oops"}')).toThrow();
    expect(parseProgress('{"completed":[0,2,9]}')).toEqual({ completed: [0] });
  });
  it("reports unavailable storage to the caller", () => {
    expect(() =>
      saveProgress(emptyProgress(), {
        setItem: () => {
          throw new Error("Quota exceeded");
        },
      }),
    ).toThrow("Quota");
  });
});

it("bounds persisted progress to the lesson catalog and rejects noninteger IDs", () => {
  const all = Array.from({ length: LESSON_COUNT }, (_, i) => i);
  expect(
    parseProgress(
      JSON.stringify({ completed: [...all, LESSON_COUNT, 999, -1, 0.5, "0"] }),
    ),
  ).toEqual({ completed: all });
  for (const id of [-1, 0.5, NaN, Infinity, LESSON_COUNT]) {
    expect(completeLesson({ completed: all }, id)).toEqual({ completed: all });
  }
});
