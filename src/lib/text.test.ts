import { describe, expect, it } from 'vitest';
import { episodeLabel, seasonName, stripHtml, yearRange } from './text';

describe('stripHtml', () => {
  it('returns the text of an HTML summary', () => {
    expect(stripHtml('<p>A <b>bold</b> plan.</p>')).toBe('A bold plan.');
  });

  it('returns an empty string for a missing summary', () => {
    expect(stripHtml(null)).toBe('');
  });

  it('does not run scripts or keep markup', () => {
    expect(stripHtml('<img src=x onerror="alert(1)">Safe')).toBe('Safe');
  });
});

describe('episodeLabel', () => {
  it('labels a numbered episode', () => {
    expect(episodeLabel(2, 5)).toBe('S2 · E5');
  });

  it('labels an unnumbered episode as a special', () => {
    expect(episodeLabel(3, null)).toBe('S3 · Special');
  });

  it('shows a season named after its year as the year', () => {
    expect(episodeLabel(2026, 182)).toBe('2026 · E182');
    expect(episodeLabel(2026, null)).toBe('2026 · Special');
  });
});

describe('seasonName', () => {
  it('names numbered seasons and year seasons', () => {
    expect(seasonName(3)).toBe('Season 3');
    expect(seasonName(2026)).toBe('2026');
  });
});

describe('yearRange', () => {
  const show = { premiered: '2012-04-15', ended: null, status: 'Running' };

  it('leaves a running show open-ended', () => {
    expect(yearRange(show)).toBe('2012–');
  });

  it('gives both years for a finished show', () => {
    expect(yearRange({ ...show, ended: '2017-04-16', status: 'Ended' })).toBe('2012–2017');
  });

  it('gives one year when a show started and ended in the same year', () => {
    expect(yearRange({ ...show, ended: '2012-12-01', status: 'Ended' })).toBe('2012');
  });

  it('does not leave an ended show open when the end date is missing', () => {
    expect(yearRange({ ...show, status: 'Ended' })).toBe('2012');
  });

  it('is empty when the premiere date is unknown', () => {
    expect(yearRange({ ...show, premiered: null })).toBe('');
  });
});
