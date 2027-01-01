# Repository Guidelines

## Project Structure & Module Organization
- `app/` contains the Next.js App Router entry points: `layout.tsx` (metadata and global styles) and `page.tsx` (main markup).
- `app/components/` holds client-only behavior (navbar scroll hide/show, cookie banner).
- `app/robots.ts` and `app/sitemap.ts` generate SEO metadata routes.
- `css/` holds styles: `normalize.css` (vendor reset) and `screen.css` (site styles and variables) imported in `app/layout.tsx`.
- `public/assets/images/` stores site imagery used in the portfolio cards and social previews.
- `public/` contains static assets like favicons, `site.webmanifest`, and `resume.pdf`.

## Build, Test, and Development Commands
This repo is a Next.js app.
- Install dependencies: `bun install`
- Local dev server: `bun run dev`
  - Open `http://localhost:3000` in your browser.
- Production build: `bun run build`
- Serve production build: `bun run start`

## Coding Style & Naming Conventions
- Indentation: TS/TSX/JS use 2 spaces; CSS uses 2 spaces (match existing files).
- Class naming follows a BEM-like pattern with a `c-` prefix (e.g., `c-header__nav`, `c-nav__item--button`).
- Keep CSS variables centralized in `:root` in `css/screen.css`.
- Use double quotes in TS/TSX/JS and keep semicolons in JS/TS.

## Testing Guidelines
- `bun run lint` and `bun run test:e2e` (Playwright, against a production build from `bun run build`) run locally and in CI on every pull request.
- Update visual baselines only for intended changes: `bun run test:e2e --update-snapshots`.

## Rules and what enforces them
When a mistake repeats, add its rule here and enforce it at the highest level that works: architecture, then a lint, then a test.

| Rule | Enforced by |
| --- | --- |
| The theme has one owner: read it with `getTheme()`, change it with `setTheme()` and react with `onThemeChange()` from `lib/theme.ts`. | Lint: `no-restricted-syntax` on `dataset.theme` and `data-theme` attribute access outside `lib/theme.ts`. |
| theme-color metas live in the `<head>` of `app/layout.tsx`, never in Next's `viewport`. | Lint: `no-restricted-syntax` on `themeColor`; test "the browser bar keeps the chosen theme across navigation". |
| A file that animates with `requestAnimationFrame` takes its times from the frame timestamp, never `performance.now()` or `Date.now()`. | Lint: `portfolio/frame-clock` in `eslint.config.mjs`; test "the race preview wraps from the last lap back to lap 1". |
| Theme-dependent visuals follow `html[data-theme]` in CSS, so they are right before hydration. | Test "the toggle shows the moon before the page hydrates". |
| The light theme opts out of Chrome's auto dark mode (`color-scheme: only light`). | Test "Chrome's auto dark mode leaves both themes as designed". |
| Spacing and component sizes in `css/` sit on Material's 8px grid, with 4px half-steps for small elements. Type, borders, radii, shadows, motion, breakpoints and hairlines of 3px or less are exempt. | Lint: `portfolio/spacing-grid` (`bun run lint --fix` rounds to the grid; check centred geometry by hand). |
| `public/.well-known/security.txt` is renewed before it expires, with `Expires` less than a year ahead (RFC 9116). | Test "security.txt is plain text and renewed before it expires" (fails from 30 days before expiry). |
| Content hidden for an entrance animation is hidden on screens only and never while it is on screen. | Tests "a card peeking in…", "going back to the work section…" and "printing the home page…". |

## Commit & Pull Request Guidelines
- Commit messages in history are short, sentence-case, and verb-led (e.g., “Update portfolio content and layout”).
- For PRs, include a concise summary, note manual testing performed, and attach screenshots/GIFs for UI changes.
- If you change URLs, social images, or metadata, update `app/sitemap.ts` and the Open Graph/Twitter tags in `app/layout.tsx`.
- Use git flow for feature, release, and hotfix branches (e.g., `git flow feature start <name>`, `git flow release start <version>`, `git flow hotfix start <version>`).

## Security & Configuration Notes
- Google Analytics is loaded via CDN. If you replace it, update the `<head>` links and verify CSP or privacy requirements as needed.
