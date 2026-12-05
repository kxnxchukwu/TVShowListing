# Episodic

See what's on TV today in the UK and Ireland and other countries, find any show, browse its episodes season by season and save your favourites. Show data comes from the [TVMaze API](https://www.tvmaze.com/api).

**Live: [episodic.kenechukwu.dev](https://episodic.kenechukwu.dev/)**

<p>
  <img src="docs/desktop.webp" width="70%" alt="Episodic on a desktop: the On TV today page with its country picker set to UK and Ireland, above a grid of episode cards with show posters, air times and heart buttons">
  <img src="docs/phone.webp" width="26%" alt="Episodic on a phone: the same page, with the country picker under the heading and episodes as compact rows">
</p>

## Features

- **On TV today:** today's schedule for the UK and Ireland, the US, Canada, Australia or Japan, in that country's own time and in the order shows air. "Today" is worked out in the country's time zone, so Sydney can be a day ahead of London. The chosen country is remembered and kept in the URL. News and talk shows are left out so series aren't crowded out.
- **Search:** find a show by name and open it from a grid of posters.
- **Show pages:** poster, years, rating, genres and summary, with episodes by season. Running shows open on their latest season, and the season is kept in the URL so links can be shared.
- **Favourites:** heart any episode to save it. Favourites are kept in the browser's local storage, so there's no account to make.
- **Phone layout, loading screens and error states:** the layout works down to small phones. Placeholder cards show while data loads, and errors come with a "Try again" button.

## Tech

- React 19 and TypeScript (strict)
- Vite
- React Router 7
- TanStack Query for API data, Zustand for favourites (saved in localStorage)
- Tailwind CSS v4
- Vitest and Testing Library, plus Playwright for browser tests
- ESLint and Prettier, checked in CI by GitHub Actions

## Running it

Requires Node.js 22.22 or newer (see `.nvmrc`).

```bash
npm install
npm run dev
```

Other scripts:

| Script                 | What it does                   |
| ---------------------- | ------------------------------ |
| `npm test`             | Run the tests once             |
| `npm run test:watch`   | Run the tests on every change  |
| `npm run test:e2e`     | Run the Playwright tests       |
| `npm run build`        | Type-check and build to `dist` |
| `npm run preview`      | Serve the production build     |
| `npm run typecheck`    | Type-check only                |
| `npm run lint`         | Run ESLint                     |
| `npm run format`       | Format files with Prettier     |
| `npm run format:check` | Check formatting               |

## Tests

The tests render the whole app in jsdom and replace `fetch` with canned TVMaze responses, so they don't need a network connection. They cover the home schedule, search, season switching, favourites, error and retry states, and the 404 page. Pure helpers such as the schedule merging and year ranges have their own unit tests.

The Playwright tests in `e2e/` run the production build in Chromium, at desktop size and on a phone-sized screen. TVMaze is mocked there too. They check what jsdom can't, such as the phone layout, direct links, reloading, and favourites surviving a reload. The first run needs a browser:

```bash
npx playwright install chromium
npm run test:e2e
```

CI runs formatting, lint, type check, unit tests and a build, and the Playwright tests as a separate job, on every pull request and every push to `master`.

Dependabot checks for package and GitHub Actions updates once a month. Minor and patch updates come together in one PR, and each major update gets its own, so CI checks every update before it's merged.

## Deploying

The app is a static site. On Vercel, import the repository and keep the detected Vite settings. `vercel.json` sends every path to `index.html`, so links such as `/shows/123` work when opened directly.

## Project layout

```
src/
  api/         TVMaze client, query definitions and schedule merging
  components/  Header, episode cards, skeletons and other shared pieces
  pages/       One component per route
  stores/      Favourites (Zustand, persisted)
  lib/         Text helpers
  test/        Test setup, fixtures and a render helper
e2e/           Playwright browser tests
```
