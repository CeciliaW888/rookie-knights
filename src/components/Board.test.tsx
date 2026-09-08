import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { Chess } from "chess.js";
import { describe, expect, it, vi } from "vitest";
import { Board } from "./Board";

describe("board grid keyboard model", () => {
  it("has eight rows, 64 cells and exactly one tab stop, including after pointer selection", () => {
    const onSquare = vi.fn();
    render(<Board game={new Chess()} onSquare={onSquare} />);
    const grid = screen.getByRole("grid");
    expect(within(grid).getAllByRole("row")).toHaveLength(8);
    expect(within(grid).getAllByRole("gridcell")).toHaveLength(64);
    const stops = () =>
      within(grid)
        .getAllByRole("button")
        .filter((b) => b.tabIndex === 0);
    expect(stops()).toEqual([
      screen.getByRole("button", { name: "a8, Black rook" }),
    ]);
    const pawn = screen.getByRole("button", { name: "e2, White pawn" });
    fireEvent.click(pawn);
    expect(stops()).toEqual([pawn]);
    expect(pawn).toHaveFocus();
    expect(onSquare).toHaveBeenCalledWith("e2");
  });
  it("clamps every arrow at every file and rank edge instead of wrapping", () => {
    render(<Board game={new Chess()} onSquare={vi.fn()} />);
    const squares = screen.getAllByRole("button");
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const origin = squares[row * 8 + col];
        for (const [key, target] of [
          ["ArrowLeft", row * 8 + Math.max(0, col - 1)],
          ["ArrowRight", row * 8 + Math.min(7, col + 1)],
          ["ArrowUp", Math.max(0, row - 1) * 8 + col],
          ["ArrowDown", Math.min(7, row + 1) * 8 + col],
          ["Home", row * 8],
          ["End", row * 8 + 7],
        ] as const) {
          act(() => origin.focus());
          fireEvent.keyDown(origin, { key });
          expect(squares[target]).toHaveFocus();
          expect(squares.filter((b) => b.tabIndex === 0)).toEqual([
            squares[target],
          ]);
        }
      }
    }
    fireEvent.keyDown(document.activeElement!, { key: "Home", ctrlKey: true });
    expect(squares[0]).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "End", ctrlKey: true });
    expect(squares[63]).toHaveFocus();
  });
  it("keeps a completed board explorable without activating squares", () => {
    const onSquare = vi.fn();
    render(<Board game={new Chess()} disabled onSquare={onSquare} />);
    const square = screen.getAllByRole("button")[0];
    fireEvent.click(square);
    expect(onSquare).not.toHaveBeenCalled();
    fireEvent.keyDown(square, { key: "ArrowRight" });
    expect(screen.getAllByRole("button")[1]).toHaveFocus();
  });
});
