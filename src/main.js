import {
  GRID_SIZE,
  createGameState,
  setDirection,
  stepGame
} from "./snake-logic.js";

const SPEED_STEPS_MS = [240, 200, 170, 140, 115, 95, 80];
const DEFAULT_SPEED_LEVEL = 2;
const STORAGE_KEY = "snake-best-score";
const SPEED_STORAGE_KEY = "snake-speed-level";
const board = document.querySelector("#board");
const scoreValue = document.querySelector("#score");
const bestScoreValue = document.querySelector("#best-score");
const statusValue = document.querySelector("#status");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const speedSlider = document.querySelector("#speed-slider");
const speedLevelValue = document.querySelector("#speed-level");
const directionButtons = document.querySelectorAll("[data-direction]");

let gameState = createGameState();
let bestScore = Number.parseInt(window.localStorage.getItem(STORAGE_KEY) ?? "0", 10) || 0;
let speedLevel =
  Number.parseInt(window.localStorage.getItem(SPEED_STORAGE_KEY) ?? String(DEFAULT_SPEED_LEVEL), 10) ||
  DEFAULT_SPEED_LEVEL;
let isPaused = false;
let accumulator = 0;
let lastTimestamp = 0;

speedLevel = Math.min(Math.max(speedLevel, 1), SPEED_STEPS_MS.length);
bestScoreValue.textContent = String(bestScore);
board.style.setProperty("--grid-size", String(GRID_SIZE));
speedSlider.value = String(speedLevel);

function getTickMs() {
  return SPEED_STEPS_MS[speedLevel - 1];
}

function updateSpeedLabel() {
  speedLevelValue.textContent = `Level ${speedLevel}`;
}

updateSpeedLabel();

const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
  const cell = document.createElement("div");
  const x = index % GRID_SIZE;
  const y = Math.floor(index / GRID_SIZE);
  cell.className = "cell";
  cell.setAttribute("role", "gridcell");
  cell.dataset.index = String(index);
  cell.dataset.x = String(x);
  cell.dataset.y = String(y);

  if ((x + y) % 2 === 1) {
    cell.classList.add("cell--alt");
  }

  board.append(cell);
  return cell;
});

function getCellIndex({ x, y }) {
  return y * GRID_SIZE + x;
}

function updateStatus() {
  if (gameState.isGameOver) {
    statusValue.textContent = "Game over. Press restart, Enter, or R to play again.";
    pauseButton.textContent = "Pause";
    return;
  }

  if (isPaused) {
    statusValue.textContent = "Paused. Press Space, P, or the button to resume.";
    pauseButton.textContent = "Resume";
    return;
  }

  statusValue.textContent = "Use arrow keys or WASD to steer.";
  pauseButton.textContent = "Pause";
}

function syncBestScore() {
  if (gameState.score > bestScore) {
    bestScore = gameState.score;
    window.localStorage.setItem(STORAGE_KEY, String(bestScore));
  }

  bestScoreValue.textContent = String(bestScore);
}

function render() {
  for (const cell of cells) {
    cell.className = "cell";

    if ((Number(cell.dataset.x) + Number(cell.dataset.y)) % 2 === 1) {
      cell.classList.add("cell--alt");
    }
  }

  if (gameState.food) {
    cells[getCellIndex(gameState.food)].classList.add("cell--food");
  }

  gameState.snake.forEach((segment, index) => {
    const cell = cells[getCellIndex(segment)];
    cell.classList.add("cell--snake");

    if (index === 0) {
      cell.classList.add("cell--head");
    }
  });

  scoreValue.textContent = String(gameState.score);
  syncBestScore();
  updateStatus();
}

function tick() {
  gameState = stepGame(gameState);
  render();
}

function advanceBy(ms) {
  if (gameState.isGameOver || isPaused) {
    return;
  }

  accumulator += ms;

  while (accumulator >= getTickMs() && !gameState.isGameOver) {
    accumulator -= getTickMs();
    tick();
  }
}

function restartGame() {
  accumulator = 0;
  isPaused = false;
  gameState = createGameState();
  render();
}

function queueDirection(direction) {
  gameState = setDirection(gameState, direction);
}

function togglePause() {
  if (gameState.isGameOver) {
    return;
  }

  isPaused = !isPaused;
  updateStatus();
}

function setSpeedLevel(nextLevel) {
  speedLevel = Math.min(Math.max(nextLevel, 1), SPEED_STEPS_MS.length);
  window.localStorage.setItem(SPEED_STORAGE_KEY, String(speedLevel));
  speedSlider.value = String(speedLevel);
  accumulator = Math.min(accumulator, Math.max(0, getTickMs() - 1));
  updateSpeedLabel();
}

function frame(timestamp) {
  if (lastTimestamp === 0) {
    lastTimestamp = timestamp;
  }

  const delta = timestamp - lastTimestamp;
  lastTimestamp = timestamp;
  advanceBy(delta);
  window.requestAnimationFrame(frame);
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const directionMap = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right"
  };

  if (directionMap[key]) {
    event.preventDefault();
    queueDirection(directionMap[key]);
    return;
  }

  if (key === " " || key === "p") {
    event.preventDefault();
    togglePause();
    return;
  }

  if (key === "r" || (gameState.isGameOver && key === "enter")) {
    event.preventDefault();
    restartGame();
  }
});

pauseButton.addEventListener("click", togglePause);
restartButton.addEventListener("click", restartGame);
speedSlider.addEventListener("input", () => {
  setSpeedLevel(Number(speedSlider.value));
});

for (const button of directionButtons) {
  button.addEventListener("click", () => {
    queueDirection(button.dataset.direction);
  });
}

window.advanceTime = (ms) => {
  advanceBy(ms);
  render();
};

window.render_game_to_text = () =>
  JSON.stringify({
    mode: gameState.isGameOver ? "game-over" : isPaused ? "paused" : "running",
    grid: {
      origin: "top-left",
      axes: "x increases right, y increases down",
      size: GRID_SIZE
    },
    snake: gameState.snake,
    direction: gameState.direction,
    queuedDirection: gameState.pendingDirection,
    food: gameState.food,
    score: gameState.score,
    speedLevel,
    tickMs: getTickMs()
  });

render();
window.requestAnimationFrame(frame);
