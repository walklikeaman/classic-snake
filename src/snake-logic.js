export const GRID_SIZE = 16;
export const INITIAL_DIRECTION = "right";

export const DIRECTION_VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};

const OPPOSITE_DIRECTIONS = {
  up: "down",
  down: "up",
  left: "right",
  right: "left"
};

function positionsMatch(a, b) {
  return a.x === b.x && a.y === b.y;
}

function createStartingSnake(gridSize) {
  const mid = Math.floor(gridSize / 2);

  return [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid }
  ];
}

export function spawnFood(snake, gridSize, random = Math.random) {
  const openCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const occupied = snake.some((segment) => segment.x === x && segment.y === y);

      if (!occupied) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * openCells.length);
  return openCells[index];
}

export function createGameState({
  gridSize = GRID_SIZE,
  random = Math.random,
  snake = createStartingSnake(gridSize),
  direction = INITIAL_DIRECTION,
  food
} = {}) {
  return {
    gridSize,
    snake: snake.map((segment) => ({ ...segment })),
    direction,
    pendingDirection: direction,
    food: food ? { ...food } : spawnFood(snake, gridSize, random),
    score: 0,
    isGameOver: false,
    ticks: 0,
    lastEvent: "spawn"
  };
}

export function setDirection(state, nextDirection) {
  if (!DIRECTION_VECTORS[nextDirection]) {
    return state;
  }

  if (state.pendingDirection !== state.direction) {
    return state;
  }

  if (
    state.snake.length > 1 &&
    OPPOSITE_DIRECTIONS[state.direction] === nextDirection
  ) {
    return state;
  }

  if (state.direction === nextDirection) {
    return state;
  }

  return {
    ...state,
    pendingDirection: nextDirection
  };
}

export function getNextHeadPosition(head, direction) {
  const vector = DIRECTION_VECTORS[direction];

  return {
    x: head.x + vector.x,
    y: head.y + vector.y
  };
}

export function stepGame(state, random = Math.random) {
  if (state.isGameOver) {
    return state;
  }

  const direction = state.pendingDirection;
  const nextHead = getNextHeadPosition(state.snake[0], direction);
  const isOutOfBounds =
    nextHead.x < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y < 0 ||
    nextHead.y >= state.gridSize;

  if (isOutOfBounds) {
    return {
      ...state,
      direction,
      pendingDirection: direction,
      isGameOver: true,
      lastEvent: "wall-collision"
    };
  }

  const willEat = state.food !== null && positionsMatch(nextHead, state.food);
  const collisionSegments = willEat ? state.snake : state.snake.slice(0, -1);
  const hitSelf = collisionSegments.some((segment) => positionsMatch(segment, nextHead));

  if (hitSelf) {
    return {
      ...state,
      direction,
      pendingDirection: direction,
      isGameOver: true,
      lastEvent: "self-collision"
    };
  }

  const nextSnake = [nextHead, ...state.snake];

  if (!willEat) {
    nextSnake.pop();
  }

  const nextFood = willEat ? spawnFood(nextSnake, state.gridSize, random) : state.food;
  const isBoardFull = willEat && nextFood === null;

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
    food: nextFood,
    score: state.score + (willEat ? 1 : 0),
    isGameOver: isBoardFull,
    ticks: state.ticks + 1,
    lastEvent: isBoardFull ? "board-full" : willEat ? "food" : "move"
  };
}
