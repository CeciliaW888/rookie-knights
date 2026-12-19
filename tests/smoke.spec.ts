import { test, expect } from "@playwright/test";
import { lessons } from "../src/lessons";
test("complete the learning path, reload, play, and reset", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Great things start/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /2. Rook.*Locked/ }),
  ).toBeDisabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/home-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", { name: /Let’s make your first move/ })
    .click();
  for (let i = 0; i < lessons.length; i++) {
    for (let j = 0; j < lessons[i].steps.length; j++) {
      const step = lessons[i].steps[j];
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      if (i === 0 && j === 0)
        await page.screenshot({
          path: `test-results/lesson-${testInfo.project.name}.png`,
          fullPage: true,
        });
      const square = (s: string) =>
        page.getByRole("button", { name: new RegExp(`^${s},`) });
      if (step.square) await square(step.square).click();
      else if (step.mini) {
        for (const [from, to, reply] of [
          ["g1", "g5", "d6"],
          ["h2", "h6", "c7"],
          ["g5", "g7", "b8"],
          ["h6", "h8", null],
        ]) {
          await square(from!).click();
          await square(to!).click();
          if (reply) {
            await expect(square(reply)).toHaveAccessibleName(
              new RegExp(`^${reply}, Black king`),
            );
            await expect(page.getByRole("status")).toContainText("Black moved");
            await expect(
              page.getByRole("button", { name: /Finish chapter/ }),
            ).toHaveCount(0);
          }
        }
        await expect(page.getByText("Checkmate — White wins.")).toBeVisible();
      } else {
        await square(step.from!).click();
        await square(step.to!).click();
        if (step.promotion)
          await page
            .getByRole("button", { name: "Queen", exact: true })
            .click();
      }
      await expect(page.getByRole("status")).toContainText(step.success);
      await page
        .getByRole("button", {
          name:
            j === lessons[i].steps.length - 1
              ? /Finish chapter/
              : /Next challenge/,
        })
        .click();
    }
    if (i < 5) await page.getByRole("button", { name: /Next chapter/ }).click();
  }
  await page.getByRole("button", { name: /See your learning path/ }).click();
  await page.reload();
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "6",
  );
  await page.getByRole("button", { name: /Free play/ }).click();
  for (const [from, to] of [
    ["f2", "f3"],
    ["e7", "e5"],
    ["g2", "g4"],
    ["d8", "h4"],
  ]) {
    await page.getByRole("button", { name: new RegExp(`^${from},`) }).click();
    await page.getByRole("button", { name: new RegExp(`^${to},`) }).click();
  }
  await expect(page.getByText("Checkmate — Black wins.")).toBeVisible();
  await page.getByRole("button", { name: "Undo move" }).click();
  await expect(page.getByText("Black to move.")).toBeVisible();
  await page.screenshot({
    path: `test-results/board-${testInfo.project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Reset progress", exact: true })
    .click();
  await page.getByRole("button", { name: "Yes, reset progress" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "0",
  );
  expect(errors).toEqual([]);
});
test("keyboard squares and retry", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: /Let’s make your first move/ })
    .click();
  const a8 = page.getByRole("button", { name: "a8, empty" });
  await a8.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("button", { name: "b8, empty" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("You found b8");
  await page.getByRole("button", { name: "h1, empty" }).click();
  await page.getByRole("button", { name: "Retry challenge" }).click();
  await expect(
    page.getByRole("button", { name: /Next challenge/ }),
  ).toHaveCount(0);
});

test("initial Tab reaches the visible skip link; navigation remains reachable", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("body")).toBeFocused();
  const skip = page.getByRole("link", { name: "Skip to content" });
  expect(
    (await skip.boundingBox())!.y + (await skip.boundingBox())!.height,
  ).toBeLessThanOrEqual(0);
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Rookie Knights home" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Learn chess", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: /Let’s make your first move/ }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByRole("button", { name: "h1, empty" }).click();
  await expect(page.getByRole("button", { name: "h1, empty" })).toBeFocused();
  await page.getByRole("button", { name: /Next challenge/ }).click();
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByRole("button", { name: /Free play/ }).click();
  await expect(page.getByRole("main")).toBeFocused();
});

test("grid has one Tab stop, edge-safe movement, re-entry, and native activation", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: /Let’s make your first move/ })
    .click();
  await page.keyboard.press("Tab"); // back to path
  await page.keyboard.press("Tab"); // hide explanation
  await expect(
    page.getByRole("button", { name: "Hide explanation" }),
  ).toBeFocused();
  await page.keyboard.press("Tab"); // board
  const square = (s: string) =>
    page.getByRole("button", { name: new RegExp(`^${s},`) });
  await expect(square("a8")).toBeFocused();
  const stops = page.getByRole("grid").locator('button[tabindex="0"]');
  await expect(stops).toHaveCount(1);
  for (const [key, destination] of [
    ["ArrowLeft", "a8"],
    ["ArrowUp", "a8"],
    ["End", "h8"],
    ["ArrowRight", "h8"],
    ["ArrowDown", "h7"],
    ["Home", "a7"],
    ["ArrowLeft", "a7"],
    ["Control+End", "h1"],
    ["ArrowDown", "h1"],
    ["ArrowRight", "h1"],
    ["Home", "a1"],
    ["ArrowDown", "a1"],
    ["Control+Home", "a8"],
  ]) {
    await page.keyboard.press(key);
    await expect(square(destination)).toBeFocused();
    await expect(stops).toHaveCount(1);
  }
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("You found b8");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "A little hint" }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(square("b8")).toBeFocused();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toContainText("h1 is light");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("h1 is light");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "A little hint" }),
  ).toBeFocused();
});

test("promotion restores keyboard focus after cancel, wrong choice, and success", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("rookie-knights-progress-v1", '{"completed":[0,1,2]}'),
  );
  await page.goto("/");
  await page.getByRole("button", { name: /4. Knight.*Start lesson/ }).click();
  const square = (s: string) =>
    page.getByRole("button", { name: new RegExp(`^${s},`) });
  for (const [from, to] of [
    ["b1", "c3"],
    ["e2", "e4"],
    ["e4", "d5"],
  ]) {
    await square(from).click();
    await square(to).click();
    await page.getByRole("button", { name: /Next challenge/ }).click();
  }
  await square("a7").click();
  await square("a8").click();
  await expect(
    page.getByRole("button", { name: "Queen", exact: true }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Cancel promotion" }).click();
  await expect(square("a7")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Knight", exact: true }).click();
  await expect(square("a8")).toBeFocused();
  await expect(
    page.getByRole("button", { name: /Finish chapter/ }),
  ).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Queen", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Space");
  await expect(square("a8")).toBeFocused();
  await expect(square("a8")).toHaveAccessibleName(/White queen/);
  await expect(
    page.getByRole("button", { name: /Finish chapter/ }),
  ).toBeVisible();
});

test("new game confirmation is announced and restores keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: /Free play/ }).click();
  const square = (s: string) =>
    page.getByRole("button", { name: new RegExp(`^${s},`) });
  await square("e2").click();
  await square("e4").click();
  const trigger = page.getByRole("button", { name: "New game", exact: true });
  for (const cancel of ["Escape", "Keep playing"]) {
    await trigger.click();
    const dialog = page.getByRole("alertdialog", { name: "Start a new game?" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleDescription(
      "This board will be cleared.",
    );
    await expect(
      page.getByRole("button", { name: "Keep playing" }),
    ).toBeFocused();
    if (cancel === "Escape") await page.keyboard.press("Escape");
    else await page.keyboard.press("Enter");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await expect(square("e4")).toHaveAccessibleName(/White pawn/);
  }
  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Start new game", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(square("e2")).toHaveAccessibleName("e2, White pawn");
  await expect(page.getByText("White to move.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo move" })).toBeDisabled();
});

test("Chinese version: switch, learn, play, persist, without overflow", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const fits = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
  await page.goto("/");
  await page.getByRole("button", { name: "切换到中文" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(
    page.getByRole("heading", { level: 1, name: /了不起的旅程/ }),
  ).toBeVisible();
  expect(await fits()).toBe(true);
  await page.screenshot({
    path: `test-results/zh-home-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: /走出你的第一步/ }).click();
  await page.getByRole("button", { name: "h1，空" }).click();
  await expect(page.getByRole("status")).toContainText("h1 是浅色格");
  expect(await fits()).toBe(true);
  await page.screenshot({
    path: `test-results/zh-lesson-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: /下一个挑战/ }).click();
  await page.getByRole("button", { name: "e4，空" }).click();
  await page.getByRole("button", { name: /完成本章/ }).click();
  await expect(page.getByRole("heading", { name: "棋盘探险家" })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "1",
  );
  await page
    .getByRole("button", { name: /自由对弈/ })
    .first()
    .click();
  await page.getByRole("button", { name: "e2，白兵" }).click();
  await page.getByRole("button", { name: /^e4，/ }).click();
  await expect(page.getByText("轮到黑方走棋。")).toBeVisible();
  expect(await fits()).toBe(true);
  await page.screenshot({
    path: `test-results/zh-free-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.getByText("Black to move.")).toBeVisible();
  expect(errors).toEqual([]);
});

test("collapsing explanations keeps the board and feedback in view on iPad portrait", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "tablet", "iPad-portrait layout check");
  await page.setViewportSize({ width: 744, height: 1133 }); // iPad mini portrait
  await page.goto("/");
  await page
    .getByRole("button", { name: /Let’s make your first move/ })
    .click();
  const toggle = page.getByRole("button", { name: "Hide explanation" });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Show explanation" }),
  ).toBeFocused();
  await expect(page.getByText("Find the light square h1.")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  const board = (await page.locator(".board").boundingBox())!;
  const feedback = (await page.locator(".feedback").boundingBox())!;
  expect(board.width).toBeGreaterThan(560);
  expect(feedback.y).toBeLessThan(1133);
  await page.screenshot({ path: "test-results/ipad-portrait-collapsed.png" });
});

test("play the computer: it replies from a worker, undo works, Black flips the board", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const square = (s: string) =>
    page.getByRole("button", { name: new RegExp(`^${s},`) });
  await page.goto("/");
  await page.getByRole("button", { name: /Play with a friend/ }).click();
  await page.getByRole("radio", { name: "The computer" }).check();
  await page.getByRole("radio", { name: "Steady" }).check();
  await expect(page.getByText("Your move (White).")).toBeVisible();
  await square("e2").click();
  await square("e4").click();
  await expect(page.getByRole("status")).toContainText(
    /The computer moved its/,
    { timeout: 5000 },
  );
  await expect(page.getByText("Your move (White).")).toBeVisible();
  await expect(page.getByText(/Playing the computer \(Steady\)/)).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/computer-white-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Undo move" }).click();
  await expect(square("e2")).toHaveAccessibleName("e2, White pawn");
  await page.getByRole("radio", { name: "Black" }).check();
  await expect(
    page.getByRole("grid", { name: /Black at the bottom/ }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText(
    /The computer moved its/,
    { timeout: 5000 },
  );
  await expect(page.getByText("Your move (Black).")).toBeVisible();
  await page.screenshot({
    path: `test-results/computer-black-${testInfo.project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
});
