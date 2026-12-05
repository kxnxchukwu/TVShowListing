/** TVMaze summaries are HTML. Turn one into plain text without rendering it. */
export function stripHtml(html: string | null): string {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent?.trim() ?? '';
}

/** Daily shows such as soaps and quizzes number their seasons by year: 2026, not 42. */
export const isYearSeason = (season: number) => season >= 1900;

/** "Season 3", or just "2026" for a season named after its year. */
export function seasonName(season: number): string {
  return isYearSeason(season) ? String(season) : `Season ${season}`;
}

/**
 * "S1 · E3", "S1 · Special" for episodes TVMaze doesn't number, or
 * "2026 · E182" for a season named after its year.
 */
export function episodeLabel(season: number, number: number | null): string {
  const seasonPart = isYearSeason(season) ? String(season) : `S${season}`;
  return `${seasonPart} · ${number === null ? 'Special' : `E${number}`}`;
}

/**
 * "2019–2022", "2019–" for a show still running, "2019" for one that ended
 * without an end date, or "" when unknown.
 */
export function yearRange(show: {
  premiered: string | null;
  ended: string | null;
  status: string;
}): string {
  if (!show.premiered) return '';
  const start = show.premiered.slice(0, 4);
  if (show.ended) {
    const end = show.ended.slice(0, 4);
    return end === start ? start : `${start}–${end}`;
  }
  return show.status === 'Ended' ? start : `${start}–`;
}
