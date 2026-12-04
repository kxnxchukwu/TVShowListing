# Episodic

Find a TV show, browse its episodes season by season and save your favourites. Show data comes from the [TVMaze API](https://www.tvmaze.com/api).

> Work in progress: the app is being rebuilt with a new design, show search and an "On TV today" home page.

## Tech

- React 19 and TypeScript (strict)
- Vite
- React Router 7
- TanStack Query for API data, Zustand for favourites (saved in localStorage)
- Tailwind CSS v4
- ESLint and Prettier

## Running it

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Other scripts:

| Script                 | What it does                   |
| ---------------------- | ------------------------------ |
| `npm run build`        | Type-check and build to `dist` |
| `npm run preview`      | Serve the production build     |
| `npm run typecheck`    | Type-check only                |
| `npm run lint`         | Run ESLint                     |
| `npm run format`       | Format files with Prettier     |
| `npm run format:check` | Check formatting               |
