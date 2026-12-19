import { StrictMode } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlayBoard } from "./PlayBoard";
import { lessons } from "../lessons";

const square = (s: string) =>
  screen.getByRole("button", { name: new RegExp(`^${s},`) });
function move(from: string, to: string) {
  fireEvent.click(square(from));
  fireEvent.click(square(to));
}

it("rerenders repetition status and every undo from canonical history in StrictMode", () => {
  render(
    <StrictMode>
      <PlayBoard />
    </StrictMode>,
  );
  for (let cycle = 0; cycle < 2; cycle++) {
    move("g1", "f3");
    expect(screen.getByText("Black to move.")).toBeVisible();
    expect(square("f3")).toHaveAccessibleName(/White knight.*last move/);
    move("g8", "f6");
    move("f3", "g1");
    move("f6", "g8");
  }
  expect(
    screen.getByText("Draw — the same position appeared three times."),
  ).toBeVisible();
  const undo = screen.getByRole("button", { name: "Undo move" });
  fireEvent.click(undo);
  expect(screen.getByText("Black to move.")).toBeVisible();
  expect(square("g1")).toHaveAccessibleName(/White knight.*last move/);
  expect(square("f6")).toHaveAccessibleName(/Black knight/);
  for (let i = 0; i < 7; i++) fireEvent.click(undo);
  expect(undo).toBeDisabled();
  expect(screen.getByText("White to move.")).toBeVisible();
  expect(square("g1")).toHaveAccessibleName("g1, White knight");
  expect(square("g8")).toHaveAccessibleName("g8, Black knight");
  move("e2", "e4");
  expect(screen.getByText("Black to move.")).toBeVisible();
});

it("publishes automatic replies, last move, and mate together and replays deterministically", () => {
  const success = vi.fn();
  render(
    <StrictMode>
      <PlayBoard step={lessons.at(-1)!.steps[0]} onSuccess={success} />
    </StrictMode>,
  );
  for (let replay = 0; replay < 2; replay++) {
    for (const [from, to, reply] of [
      ["g1", "g5", "d6"],
      ["h2", "h6", "c7"],
      ["g5", "g7", "b8"],
    ]) {
      move(from, to);
      expect(square(to)).toHaveAccessibleName(
        new RegExp(`^${to}, White rook$`),
      );
      expect(square(reply)).toHaveAccessibleName(/Black king.*last move/);
      expect(screen.getByText("White to move.")).toBeVisible();
      expect(screen.getByRole("status")).toHaveTextContent(
        new RegExp(`Black moved .* to ${reply}`),
      );
    }
    move("h6", "h8");
    expect(screen.getByText("Checkmate — White wins.")).toBeVisible();
    expect(square("h8")).toHaveAccessibleName(/White rook.*last move/);
    expect(success).toHaveBeenCalledTimes(replay + 1);
    fireEvent.click(screen.getByRole("button", { name: "Retry challenge" }));
    expect(square("g1")).toHaveAccessibleName("g1, White rook");
  }
});

it("labels and describes confirmation, supports Escape, and restores focus and board state", () => {
  render(<PlayBoard />);
  move("e2", "e4");
  const trigger = screen.getByRole("button", { name: "New game" });
  fireEvent.click(trigger);
  const dialog = screen.getByRole("alertdialog", { name: "Start a new game?" });
  expect(dialog).toHaveAccessibleDescription("This board will be cleared.");
  expect(screen.getByRole("button", { name: "Keep playing" })).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
  expect(square("e4")).toHaveAccessibleName(/White pawn/);
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("button", { name: "Start new game" }));
  expect(trigger).toHaveFocus();
  expect(square("e2")).toHaveAccessibleName("e2, White pawn");
  expect(screen.getByRole("button", { name: "Undo move" })).toBeDisabled();
  expect(screen.getByText("White to move.")).toBeVisible();
});

describe("playing the computer", () => {
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it("replies to your move, locks settings mid-game, and undoes both moves", async () => {
    render(<PlayBoard />);
    fireEvent.click(screen.getByRole("radio", { name: "The computer" }));
    expect(screen.getByRole("radio", { name: "Gentle" })).toBeChecked();
    expect(screen.getByText("Your move (White).")).toBeVisible();
    move("e2", "e4");
    expect(screen.getByText("The computer is thinking…")).toBeVisible();
    expect(
      screen.getByText(/Playing the computer \(Gentle\) as White/),
    ).toBeVisible();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    fireEvent.click(square("d2"));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Wait for the computer’s move.",
    );
    expect(
      await screen.findByText(/^The computer moved its/, {}, { timeout: 4000 }),
    ).toBeVisible();
    expect(screen.getByText("Your move (White).")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Undo move" }));
    expect(square("e2")).toHaveAccessibleName("e2, White pawn");
    expect(screen.getByRole("button", { name: "Undo move" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "The computer" })).toBeChecked();
  });
  it("lets you play Black: the board flips and the computer opens", async () => {
    render(<PlayBoard />);
    fireEvent.click(screen.getByRole("radio", { name: "The computer" }));
    fireEvent.click(screen.getByRole("radio", { name: "Black" }));
    expect(
      screen.getByRole("grid", { name: /^Chessboard, Black at the bottom/ }),
    ).toBeVisible();
    expect(
      within(screen.getByRole("grid")).getAllByRole("button")[0],
    ).toHaveAccessibleName("h1, White rook");
    expect(screen.getByText("BLACK’S SIDE")).toBeVisible();
    expect(
      await screen.findByText(/^The computer moved its/, {}, { timeout: 4000 }),
    ).toBeVisible();
    expect(screen.getByText("Your move (Black).")).toBeVisible();
    // Only the computer has moved, so there is nothing of yours to undo yet.
    expect(screen.getByRole("button", { name: "Undo move" })).toBeDisabled();
    // Settings stay open until you move.
    fireEvent.click(screen.getByRole("radio", { name: "Tricky" }));
    expect(
      screen.getByText("Thinks further ahead. A real challenge."),
    ).toBeVisible();
  });
  it("cancels the computer's pending reply when you undo while it thinks", async () => {
    render(<PlayBoard />);
    fireEvent.click(screen.getByRole("radio", { name: "The computer" }));
    move("e2", "e4");
    fireEvent.click(screen.getByRole("button", { name: "Undo move" }));
    expect(square("e2")).toHaveAccessibleName("e2, White pawn");
    await new Promise((resolve) => setTimeout(resolve, 900));
    expect(screen.getByText("Your move (White).")).toBeVisible();
    expect(screen.queryByText(/^The computer moved/)).not.toBeInTheDocument();
  });
});
