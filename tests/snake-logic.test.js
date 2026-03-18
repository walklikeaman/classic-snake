import test from "node:test";
import assert from "node:assert/strict";

import {
  createGameState,
  setDirection,
  spawnFood,
  stepGame
} from "../src/snake-logic.js";

test("moves the snake one cell in the current direction", () => {
  const state = createGameState({
    gridSize: 8,
    snake: [
      { x: 4, y: 4 },
      { x: 3, y: 4 },
      { x: 2, y: 4 }
    ],
    food: { x: 0, y: 0 }
  });

  const nextState = stepGame(state);

  assert.deepEqual(nextState.snake, [
    { x: 5, y: 4 },
    { x: 4, y: 4 },
    { x: 3, y: 4 }
  ]);
  assert.equal(nextState.score, 0);
  assert.equal(nextState.isGameOver, false);
});

test("ignores immediate reverse direction input", () => {
  const state = createGameState({
    gridSize: 8,
    snake: [
      { x: 4, y: 4 },
      { x: 3, y: 4 },
      { x: 2, y: 4 }
    ],
    food: { x: 0, y: 0 }
  });

  const nextState = setDirection(state, "left");

  assert.equal(nextState.pendingDirection, "right");
});

test("grows the snake and increments score when food is eaten", () => {
  const state = createGameState({
    gridSize: 8,
    snake: [
      { x: 4, y: 4 },
      { x: 3, y: 4 },
      { x: 2, y: 4 }
    ],
    food: { x: 5, y: 4 }
  });

  const nextState = stepGame(state, () => 0);

  assert.deepEqual(nextState.snake, [
    { x: 5, y: 4 },
    { x: 4, y: 4 },
    { x: 3, y: 4 },
    { x: 2, y: 4 }
  ]);
  assert.equal(nextState.score, 1);
  assert.equal(nextState.lastEvent, "food");
  assert.notDeepEqual(nextState.food, { x: 5, y: 4 });
});

test("flags game over when the snake hits a wall", () => {
  const state = createGameState({
    gridSize: 4,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 }
    ],
    food: { x: 0, y: 0 }
  });

  const nextState = stepGame(state);

  assert.equal(nextState.isGameOver, true);
  assert.equal(nextState.lastEvent, "wall-collision");
});

test("flags game over when the snake collides with itself", () => {
  const state = createGameState({
    gridSize: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 3 },
      { x: 3, y: 2 },
      { x: 3, y: 1 },
      { x: 2, y: 1 }
    ],
    direction: "down",
    food: { x: 0, y: 0 }
  });

  const nextState = stepGame(state);

  assert.equal(nextState.isGameOver, true);
  assert.equal(nextState.lastEvent, "self-collision");
});

test("spawns food only on empty cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 }
  ];

  const food = spawnFood(snake, 2, () => 0);

  assert.deepEqual(food, { x: 1, y: 1 });
});
