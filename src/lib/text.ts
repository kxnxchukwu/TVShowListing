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

/** "2019–2022", "2019–" for a show still running, or "" when unknown. */
export function yearRange(premiered: string | null, ended: string | null): string {
  if (!premiered) return '';
  const start = premiered.slice(0, 4);
  return ended ? (ended.startsWith(start) ? start : `${start}–${ended.slice(0, 4)}`) : `${start}–`;
}
