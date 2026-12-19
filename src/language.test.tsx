import { fireEvent, render, screen } from "@testing-library/react";
import { Chess } from "chess.js";
import { describe, expect, it } from "vitest";
import App from "./App";
import { gameStatus } from "./chess";
import { initialLang, LANG_STORAGE_KEY, saveLang } from "./language";
import { lessons, lessonsFor } from "./lessons";
import { zhLessonText } from "./lessons-zh";
import { STORAGE_KEY } from "./progress";

describe("language preference", () => {
  it("prefers a saved choice, then the browser, then English", () => {
    const stored = (value: string | null) => ({ getItem: () => value });
    expect(initialLang(stored("zh"), ["en-AU"])).toBe("zh");
    expect(initialLang(stored("en"), ["zh-CN"])).toBe("en");
    expect(initialLang(stored(null), ["zh-TW"])).toBe("zh");
    expect(initialLang(stored("fr"), ["fr-FR"])).toBe("en");
    expect(initialLang(stored(null), [])).toBe("en");
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    expect(initialLang(blocked, ["zh-Hans"])).toBe("zh");
  });
});

describe("blocked storage", () => {
  it("falls back instead of throwing when reading localStorage itself throws", () => {
    const original = Object.getOwnPropertyDescriptor(
      globalThis,
      "localStorage",
    )!;
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get() {
        throw new DOMException("Storage denied", "SecurityError");
      },
    });
    try {
      expect(initialLang(undefined, ["zh-CN"])).toBe("zh");
      expect(() => saveLang("zh")).not.toThrow();
      render(<App />);
      fireEvent.click(screen.getByRole("button", { name: "切换到中文" }));
      expect(document.documentElement.lang).toBe("zh-CN");
    } finally {
      Object.defineProperty(globalThis, "localStorage", original);
    }
  });
});

describe("Chinese lessons", () => {
  it("translate every chapter and challenge without changing positions or answers", () => {
    const zh = lessonsFor("zh");
    expect(zhLessonText).toHaveLength(lessons.length);
    zh.forEach((lesson, i) => {
      expect(lesson.title).not.toBe(lessons[i].title);
      expect(lesson.steps).toHaveLength(lessons[i].steps.length);
      lesson.steps.forEach((step, j) => {
        const en = lessons[i].steps[j];
        for (const key of ["title", "text", "task", "hint", "success"] as const)
          expect(step[key]).toMatch(/[\u4e00-\u9fff]/);
        expect({
          ...step,
          title: "",
          text: "",
          task: "",
          hint: "",
          success: "",
        }).toEqual({
          ...en,
          title: "",
          text: "",
          task: "",
          hint: "",
          success: "",
        });
      });
    });
  });
  it("describes game states in Chinese", () => {
    expect(gameStatus(new Chess(), "zh")).toBe("轮到白方走棋。");
    expect(gameStatus(new Chess("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1"), "zh")).toBe(
      "将死！白方获胜。",
    );
  });
});

describe("language switch", () => {
  it("switches the whole app, remembers the choice and keeps progress", () => {
    localStorage.setItem(STORAGE_KEY, '{"completed":[0]}');
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "切换到中文" }));
    expect(document.documentElement.lang).toBe("zh-CN");
    expect(document.title).toContain("新手骑士");
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe("zh");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "了不起的旅程",
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    fireEvent.click(
      screen.getByRole("button", { name: /第 2 章：车和象。开始本课/ }),
    );
    expect(screen.getByText("把车从 d4 走到 d7。")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "d4，白车" }));
    expect(screen.getByRole("status")).toHaveTextContent("已选中 d4 上的车");
    fireEvent.click(screen.getByRole("button", { name: /^d7，/ }));
    expect(screen.getByRole("status")).toHaveTextContent("沿着 d 列一路向上");
    // Switching mid-challenge re-renders feedback and keeps the solved state.
    fireEvent.click(screen.getByRole("button", { name: "Switch to English" }));
    expect(document.documentElement.lang).toBe("en-AU");
    expect(screen.getByRole("status")).toHaveTextContent(
      "A straight journey up the d-file",
    );
    expect(
      screen.getByRole("button", { name: /Next challenge/ }),
    ).toBeVisible();
  });
  it("starts in Chinese when that was the saved choice", () => {
    localStorage.setItem(LANG_STORAGE_KEY, "zh");
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /走出你的第一步/ }));
    fireEvent.click(screen.getByRole("button", { name: "b8，空" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "你找到的是 b8。请找 h1：h 列，第 1 行。",
    );
    fireEvent.click(screen.getByRole("button", { name: "h1，空" }));
    fireEvent.click(screen.getByRole("button", { name: /下一个挑战/ }));
    fireEvent.click(screen.getByRole("button", { name: "e4，空" }));
    fireEvent.click(screen.getByRole("button", { name: /完成本章/ }));
    expect(screen.getByRole("heading", { name: "棋盘探险家" })).toBeVisible();
  });
});
