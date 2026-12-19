import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { StrictMode } from "react";
import App from "./App";
import { PlayBoard } from "./components/PlayBoard";
import { lessons } from "./lessons";
import { STORAGE_KEY } from "./progress";
describe("learning journey", () => {
  it("finishes a lesson, persists progress, and unlocks the next", () => {
    render(<App />);
    expect(
      screen.getByRole("button", { name: /2. Rook.*Locked/ }),
    ).toBeDisabled();
    fireEvent.click(
      screen.getByRole("button", { name: /Let’s make your first move/ }),
    );
    fireEvent.click(screen.getByRole("button", { name: "h1, empty" }));
    fireEvent.click(screen.getByRole("button", { name: /Next challenge/ }));
    fireEvent.click(screen.getByRole("button", { name: "e4, empty" }));
    fireEvent.click(screen.getByRole("button", { name: /Finish chapter/ }));
    expect(
      screen.getByRole("heading", { name: "Board explorer" }),
    ).toBeVisible();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({
      completed: [0],
    });
    fireEvent.click(
      screen.getByRole("button", { name: /See your learning path/ }),
    );
    expect(
      screen.getByRole("button", { name: /2. Rook.*Start lesson/ }),
    ).toBeEnabled();
  });
  it("retry clears success and provides a working hint", () => {
    const onReset = vi.fn();
    render(<PlayBoard step={lessons[0].steps[0]} onReset={onReset} />);
    fireEvent.click(screen.getByRole("button", { name: "h1, empty" }));
    expect(screen.getByRole("status")).toHaveTextContent("h1 is light");
    fireEvent.click(screen.getByRole("button", { name: "Retry challenge" }));
    expect(onReset).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "A little hint" }));
    expect(screen.getByText(/Follow the bottom row/)).toBeVisible();
  });
  it("reset requires a choice and restores the empty path", () => {
    localStorage.setItem(STORAGE_KEY, '{"completed":[0,1]}');
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep my progress" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "2",
    );
    fireEvent.click(screen.getByRole("button", { name: "Reset progress" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Yes, reset progress" }),
    );
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
  });
  it("offers a real promotion choice", () => {
    render(<PlayBoard step={lessons[3].steps[3]} />);
    fireEvent.click(screen.getByRole("button", { name: "a7, White pawn" }));
    fireEvent.click(screen.getByRole("button", { name: /a8, empty/ }));
    fireEvent.click(screen.getByRole("button", { name: "Queen" }));
    expect(
      screen.getByRole("button", { name: /^a8, White queen/ }),
    ).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("became a queen");
  });
  it("plays and undoes moves on the board", () => {
    render(<PlayBoard />);
    fireEvent.click(screen.getByRole("button", { name: "e2, White pawn" }));
    fireEvent.click(screen.getByRole("button", { name: /e4, empty/ }));
    expect(screen.getByText("Black to move.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Undo move" }));
    expect(
      screen.getByRole("button", { name: "e2, White pawn" }),
    ).toBeVisible();
    expect(screen.getByText("White to move.")).toBeVisible();
  });
});

describe("focus and live challenge state", () => {
  it("preserves initial focus in StrictMode and focuses only after navigation", () => {
    const scroll = vi.mocked(window.scrollTo);
    scroll.mockClear();
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    expect(document.body).toHaveFocus();
    expect(scroll).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: /Let’s make your first move/ }),
    );
    expect(screen.getByRole("main")).toHaveFocus();
    const square = screen.getByRole("button", { name: "h1, empty" });
    fireEvent.click(square);
    expect(square).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: /Next challenge/ }));
    expect(screen.getByRole("main")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "e4, empty" }));
    fireEvent.click(screen.getByRole("button", { name: /Finish chapter/ }));
    expect(screen.getByRole("main")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Replay chapter" }));
    expect(screen.getByRole("main")).toHaveFocus();
  });
  it("returns focus when dismissing progress reset", () => {
    render(<App />);
    const reset = screen.getByRole("button", { name: "Reset progress" });
    fireEvent.click(reset);
    expect(
      screen.getByRole("button", { name: "Keep my progress" }),
    ).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Keep my progress" }));
    expect(reset).toHaveFocus();
  });
  it("rejects legal wrong moves and illegal moves without advancing the board", () => {
    const success = vi.fn();
    render(<PlayBoard step={lessons[1].steps[0]} onSuccess={success} />);
    fireEvent.click(screen.getByRole("button", { name: "d4, White rook" }));
    fireEvent.click(screen.getByRole("button", { name: /^d5,/ }));
    expect(screen.getByRole("status")).toHaveTextContent("legal move, but");
    fireEvent.click(screen.getByRole("button", { name: /^e5,/ }));
    expect(screen.getByRole("status")).toHaveTextContent("cannot move");
    expect(success).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: /^d4, White rook/ }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /^d7,/ }));
    expect(success).toHaveBeenCalledTimes(1);
  });
  it("restores board focus on promotion cancellation and wrong choice, allowing recovery", () => {
    const success = vi.fn();
    render(<PlayBoard step={lessons[3].steps[3]} onSuccess={success} />);
    const square = (s: string) =>
      screen.getByRole("button", { name: new RegExp(`^${s},`) });
    fireEvent.click(square("a7"));
    fireEvent.click(square("a8"));
    expect(screen.getByRole("button", { name: "Queen" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Cancel promotion" }));
    expect(square("a7")).toHaveFocus();
    fireEvent.click(square("a8"));
    fireEvent.click(screen.getByRole("button", { name: "Knight" }));
    expect(success).not.toHaveBeenCalled();
    expect(square("a8")).toHaveFocus();
    expect(square("a7")).toHaveAccessibleName(/White pawn/);
    fireEvent.click(square("a8"));
    fireEvent.click(screen.getByRole("button", { name: "Queen" }));
    expect(square("a8")).toHaveFocus();
    expect(success).toHaveBeenCalledTimes(1);
  });
  it("plays the mini-game across turns and resets every part of its state", () => {
    const success = vi.fn();
    render(<PlayBoard step={lessons[5].steps[0]} onSuccess={success} />);
    const move = (from: string, to: string) => {
      for (const s of [from, to])
        fireEvent.click(
          screen.getByRole("button", { name: new RegExp(`^${s},`) }),
        );
    };
    move("g1", "g5");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Black moved e6 to d6",
    );
    expect(success).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Retry challenge" }));
    expect(
      screen.getByRole("button", { name: "e6, Black king" }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "g1, White rook" }),
    ).toBeVisible();
    move("g1", "g5");
    move("h2", "h6");
    move("g5", "g7");
    expect(success).not.toHaveBeenCalled();
    move("h6", "h8");
    expect(success).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Checkmate — White wins.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Retry challenge" }));
    expect(
      screen.getByRole("button", { name: "g1, White rook" }),
    ).toHaveAttribute("aria-disabled", "false");
  });
  it("returns focus after a new-game confirmation closes", () => {
    render(<PlayBoard />);
    const newGame = screen.getByRole("button", {
      name: "New game",
    });
    act(() => newGame.focus());
    fireEvent.click(newGame);
    expect(screen.getByRole("button", { name: "Keep playing" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Keep playing" }));
    expect(newGame).toHaveFocus();
    fireEvent.click(newGame);
    fireEvent.click(screen.getByRole("button", { name: "Start new game" }));
    expect(newGame).toHaveFocus();
  });
});

it("clears an earlier square error when the coordinate challenge succeeds", () => {
  render(<PlayBoard step={lessons[0].steps[0]} />);
  const wrong = screen.getByRole("button", { name: "b8, empty" });
  fireEvent.click(wrong);
  expect(wrong).toHaveClass("incorrect");
  fireEvent.click(screen.getByRole("button", { name: "h1, empty" }));
  expect(wrong).not.toHaveClass("incorrect");
});
it("reports a drawn mini-game without awarding completion and allows retry", () => {
  const success = vi.fn();
  render(
    <PlayBoard
      step={{ ...lessons[5].steps[0], fen: "7k/8/6K1/8/5Q2/8/8/8 w - - 0 1" }}
      onSuccess={success}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "f4, White queen" }));
  fireEvent.click(screen.getByRole("button", { name: /^f7,/ }));
  expect(screen.getByRole("status")).toHaveTextContent("Stalemate");
  expect(success).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Retry challenge" }));
  expect(screen.getByRole("button", { name: "f4, White queen" })).toBeVisible();
});

it("collapses explanations while keeping the task, and remembers it across challenges and free play", () => {
  render(<App />);
  fireEvent.click(
    screen.getByRole("button", { name: /Let’s make your first move/ }),
  );
  const toggle = screen.getByRole("button", { name: "Hide explanation" });
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(toggle);
  expect(toggle).toHaveAccessibleName("Show explanation");
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText(/The board has 8 rows/)).not.toBeVisible();
  expect(screen.getByText("Find the light square h1.")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "h1, empty" }));
  fireEvent.click(screen.getByRole("button", { name: /Next challenge/ }));
  expect(screen.queryByText(/Files are columns/)).not.toBeVisible();
  expect(screen.getByText("Find the square e4.")).toBeVisible();
  fireEvent.click(screen.getAllByRole("button", { name: /Free play/ })[0]);
  expect(screen.queryByText(/Choose a colour each/)).not.toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Show explanation" }));
  expect(screen.getByText(/Choose a colour each/)).toBeVisible();
});
