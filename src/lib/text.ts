/** TVMaze summaries are HTML. Turn one into plain text without rendering it. */
export function stripHtml(html: string | null): string {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent?.trim() ?? '';
}

/** "S1 · E3", or "S1 · Special" for episodes TVMaze doesn't number. */
export function episodeLabel(season: number, number: number | null): string {
  return `S${season} · ${number === null ? 'Special' : `E${number}`}`;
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
