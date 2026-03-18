# Classic Snake

A small browser-based Snake game built as a static web app.

Classic gameplay only:

- grid-based movement
- snake growth after eating food
- random food placement on open cells
- score and best score tracking
- wall/self collision game-over
- restart, pause, and speed control

The project is intentionally small and dependency-light. It runs as a static site, and the game rules live in a deterministic logic module so behavior is easy to reason about and test.

## Play Online

After the repository is pushed to GitHub, the game can be published with GitHub Pages so anyone can open it in a browser without installing anything.

- Repository: `https://github.com/walklikeaman/classic-snake`
- Planned Pages URL: `https://walklikeaman.github.io/classic-snake/`

## Lowest-Friction Options

- Best for players: open the GitHub Pages link in a browser.
- Best for a local macOS launch: double-click `play.command`.
- Best for development: run `npm run dev`.

![Snake gameplay](./snake-smoke.png)

## Features

- Classic Snake loop with no extra mechanics
- Keyboard controls: arrow keys and `WASD`
- On-screen controls for mobile/touch use
- Pause and restart controls
- Adjustable speed slider with persistent level
- Pure game logic covered by automated tests

## Project Structure

- `index.html` - page shell and UI controls
- `styles.css` - minimal styling for the board and controls
- `src/main.js` - render loop, input handling, speed control, persistence
- `src/snake-logic.js` - deterministic game rules
- `tests/snake-logic.test.js` - logic tests using Node's built-in test runner
- `scripts/smoke-check.mjs` - local browser smoke test used during development

## Requirements

- Node.js 18+ recommended
- Python 3 available for the local static server

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start the local server:

```bash
npm run dev
```

3. Open the game:

```text
http://127.0.0.1:4173
```

If you only want to play the game, use the GitHub Pages link instead of running it locally.

### One-Click Local Launch on macOS

If you are on macOS, you can launch the game locally by double-clicking:

```text
play.command
```

That script starts a local static server, opens the browser automatically, and stops the server when you close the dialog.

## Test

Run the deterministic logic tests:

```bash
npm test
```

## How To Play

- Use `Arrow Keys` or `WASD` to move the snake.
- Eat the red food to grow and increase your score.
- Avoid walls and your own body.
- Press `Space` or `P` to pause and resume.
- Press `R` to restart at any time.
- After game over, press `Enter` or click `Restart`.
- Use the `Speed` slider to make the game slower or faster.

## Controls

- `Arrow Up` / `W`: move up
- `Arrow Down` / `S`: move down
- `Arrow Left` / `A`: move left
- `Arrow Right` / `D`: move right
- `Space` / `P`: pause or resume
- `R`: restart immediately
- `Enter`: restart after game over

## Manual Verification Checklist

- Snake moves one cell per tick and cannot reverse into itself.
- Eating food grows the snake and increments score.
- Best score persists between runs.
- Pause freezes movement until resumed.
- Restart resets score and snake state.
- Speed slider changes the pace of the game.
- Wall collision ends the game.
- Self collision ends the game.

## Development Notes

- The game is implemented as a static site, so it can be hosted easily on GitHub Pages.
- Core rules are kept in a pure module to make the game behavior deterministic and testable.

## Publish To GitHub

Typical flow:

```bash
git init
git add .
git commit -m "Initial Snake game"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

If you want GitHub Pages, this repository can be published as a static site directly from the `main` branch.

## GitHub Pages

Because the app is fully static, it can be hosted directly with GitHub Pages. This repository includes a GitHub Actions workflow that deploys the site automatically on every push to `main`.

1. Push the repository to GitHub.
2. Open repository `Settings`.
3. Go to `Pages`.
4. Set the source to `GitHub Actions`.
5. Push to `main`.
6. Wait for the `Deploy GitHub Pages` workflow to finish.
7. Open the published Pages URL.
