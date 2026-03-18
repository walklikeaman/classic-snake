import { chromium } from "playwright";
import assert from "node:assert/strict";

const url = process.argv[2] ?? "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 900, height: 1000 } });

function readState() {
  return page.evaluate(() => JSON.parse(window.render_game_to_text()));
}

try {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector("#board .cell");

  const initial = await readState();
  assert.equal(initial.mode, "running");
  assert.equal(initial.score, 0);
  assert.equal(initial.snake.length, 3);
  assert.equal(initial.speedLevel, 2);

  await page.evaluate(() => {
    const slider = document.querySelector("#speed-slider");
    slider.value = "5";
    slider.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const faster = await readState();
  assert.equal(faster.speedLevel, 5);
  assert.ok(faster.tickMs < initial.tickMs);

  await page.keyboard.press("ArrowDown");
  await page.evaluate(() => window.advanceTime(JSON.parse(window.render_game_to_text()).tickMs));
  const afterTurn = await readState();
  assert.equal(afterTurn.direction, "down");
  assert.deepEqual(afterTurn.snake[0], { x: initial.snake[0].x, y: initial.snake[0].y + 1 });

  await page.keyboard.press("Space");
  const pausedBefore = await readState();
  await page.evaluate(() => window.advanceTime(JSON.parse(window.render_game_to_text()).tickMs * 4));
  const pausedAfter = await readState();
  assert.equal(pausedAfter.mode, "paused");
  assert.deepEqual(pausedAfter.snake, pausedBefore.snake);

  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowLeft");
  await page.evaluate(() => window.advanceTime(JSON.parse(window.render_game_to_text()).tickMs));
  const afterResume = await readState();
  assert.equal(afterResume.mode, "running");
  assert.equal(afterResume.direction, "left");

  await page.click("#restart-button");
  const restarted = await readState();
  assert.equal(restarted.mode, "running");
  assert.equal(restarted.score, 0);
  assert.equal(restarted.snake.length, 3);
  assert.equal(restarted.speedLevel, 5);

  await page.evaluate(() => window.advanceTime(JSON.parse(window.render_game_to_text()).tickMs * 8));
  const gameOver = await readState();
  assert.equal(gameOver.mode, "game-over");

  await page.keyboard.press("Enter");
  const restartedAfterGameOver = await readState();
  assert.equal(restartedAfterGameOver.mode, "running");
  assert.equal(restartedAfterGameOver.score, 0);
  assert.equal(restartedAfterGameOver.snake.length, 3);

  await page.screenshot({ path: "snake-smoke.png", fullPage: true });
  console.log(
    JSON.stringify(
      {
        ok: true,
        checked: [
          "initial render",
          "speed control",
          "direction change",
          "pause/resume",
          "restart button",
          "wall collision game-over",
          "enter-to-restart"
        ],
        screenshot: "snake-smoke.png"
      },
      null,
      2
    )
  );
} finally {
  await browser.close();
}
