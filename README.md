# Portfolio
Next.js portfolio website built with React and TypeScript.

## Development
1. Install dependencies: `bun install`
2. Run the dev server: `bun run dev`
3. Open `http://localhost:3000`

## Browser checks

Run `bunx playwright install chromium --only-shell` once. Run `bun run build` and then `bun run test:e2e`. Playwright starts the production app on port 51312 and tests desktop and mobile layouts. The checked-in screenshot baselines use Chromium on Linux. For intentional visual changes, review the differences before updating with `bun run test:e2e --update-snapshots`.

## Data and illustrations

- The replay uses recorded telemetry from [OpenF1](https://openf1.org/docs/) for the 2023 Belgian Grand Prix, session 9141. Driver positions are estimates from integrated speed and lap timing. Refresh the checked-in sample with `bun scripts/sample-spa.mjs`. Circuit geometry is adapted from [Tomislav Bacinger's F1 circuits](https://github.com/bacinger/f1-circuits) under the license in `public/assets/spa-LICENSE.txt`.
- The Pit Wall strategy comparison and Apollo Fitness workout preview use illustrative local data.
