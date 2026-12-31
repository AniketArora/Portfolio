# Portfolio
Next.js portfolio website built with React and TypeScript.

## Development
1. Install dependencies: `bun install`
2. Run the dev server: `bun run dev`
3. Open `http://localhost:3000`

## Browser checks

Run `bunx playwright install --with-deps chromium firefox webkit` once. Run `bun run build` and then `bun run test:e2e`. Playwright starts the production app on port 51312 and tests desktop and mobile layouts. The checked-in screenshot baselines use Chromium on Linux. For intentional visual changes, review the differences before updating with `bun run test:e2e --update-snapshots`.

## Data and illustrations

- The replay uses recorded telemetry from [OpenF1](https://openf1.org/docs/) for the 2023 Belgian Grand Prix, session 9141. Driver positions are estimates from integrated speed and lap timing. Refresh the checked-in sample with `bun scripts/sample-spa.mjs`. Circuit geometry is adapted from [Tomislav Bacinger's F1 circuits](https://github.com/bacinger/f1-circuits) under the license in `public/assets/spa-LICENSE.txt`.
- The Pit Wall strategy comparison and Apollo Fitness workout preview use illustrative local data.

## Project structure

- `app/page.tsx` composes the homepage. The client wrapper in `app/components/Portfolio.tsx` scopes pointer effects and timeline observers to the homepage.
- `app/components/RaceReplay.tsx` renders the circuit markup. `replayControls.ts` handles playback, input and cleanup. `raceRenderer.ts` draws positions and trails using the interpolation in `lib/telemetry.ts`.
- `lib/projects.ts` supplies the archive, project routes and sitemap. Add an entry to `lib/workflows.ts` to include an interactive diagram in a case study.
- `lib/site.ts` and `lib/brand.ts` hold shared contact details, metadata and logo geometry.
- `css/home/` contains homepage styles. Project pages use `css/projects.css`. Consent styles apply across routes.

## Pull request checks

The GitHub Actions workflow runs lint, a production build and Playwright. Chromium covers desktop and mobile layouts, including accessibility scans, motion, consent and screenshot comparisons. Firefox and WebKit run the navigation, legacy link, replay, social preview and workflow checks in `tests/navigation.spec.ts`. Failed runs upload Playwright test results.

## Exploring the portfolio

- Open search with Ctrl+K or Cmd+K. Search project titles or technologies, then use the arrow keys and Enter. Sound effects are off by default. The waveform button saves the setting locally.
- Pause the Spa replay to inspect a corner or select two driver tags to compare speeds. Drag the circuit or time slider to seek. Select the chequered line or press R with replay focus to start the lights, then tap the lights or press Space when they go out.
- The homepage Pit Wall card uses an eight-lap simulation. Apollo supports touch swipes, shorter plans and exercise completion. Open the project title for the complete case study.
- The impact controls use illustrative examples to explain the reported outcomes. The archive graph groups projects by their listed tools and disciplines.
- Shared project transitions use the browser View Transition API where supported. The pages remain navigable without it. Reduced motion disables automatic playback and decorative motion.
