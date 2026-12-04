import { describe, expect, it } from 'vitest';
import { findRegion, mergeSchedules } from './schedule';
import { makeScheduled, makeShow } from '../test/tvmaze';

describe('mergeSchedules', () => {
  it('lists an episode in both countries only once', () => {
    const shared = makeScheduled('2026-12-04T20:00:00+00:00', makeShow({ name: 'Shared' }));
    expect(mergeSchedules([[shared], [shared]])).toEqual([shared]);
  });

  it('leaves out news and talk shows', () => {
    const drama = makeScheduled('2026-12-04T21:00:00+00:00', makeShow({ type: 'Scripted' }));
    const news = makeScheduled('2026-12-04T18:00:00+00:00', makeShow({ type: 'News' }));
    const talk = makeScheduled('2026-12-04T22:00:00+00:00', makeShow({ type: 'Talk Show' }));
    expect(mergeSchedules([[drama, news], [talk]])).toEqual([drama]);
  });

  it('sorts by air time, then by show name', () => {
    const late = makeScheduled('2026-12-04T21:00:00+00:00', makeShow({ name: 'Alpha' }));
    const earlyB = makeScheduled('2026-12-04T19:00:00+00:00', makeShow({ name: 'Bravo' }));
    const earlyA = makeScheduled('2026-12-04T19:00:00+00:00', makeShow({ name: 'Alpha' }));
    expect(mergeSchedules([[late, earlyB], [earlyA]])).toEqual([earlyA, earlyB, late]);
  });

  it('puts a show airing after midnight at the end of the evening, not the start', () => {
    // 02:00 in New York on Saturday is part of Friday's TV evening.
    const lateNight = makeScheduled('2026-12-05T07:00:00+00:00', makeShow({ name: 'Late' }));
    const morning = makeScheduled('2026-12-04T10:00:00+00:00', makeShow({ name: 'Morning' }));
    expect(mergeSchedules([[lateNight, morning]])).toEqual([morning, lateNight]);
  });

  it('compares moments, not text, when offsets differ', () => {
    // 20:00 in Sydney comes before 10:00 in London on the same date.
    const london = makeScheduled('2026-12-04T10:00:00+00:00', makeShow({ name: 'London' }));
    const sydney = makeScheduled('2026-12-04T20:00:00+11:00', makeShow({ name: 'Sydney' }));
    expect(mergeSchedules([[london, sydney]])).toEqual([sydney, london]);
  });
});

describe('findRegion', () => {
  it('finds a region by its URL id and ignores unknown ids', () => {
    expect(findRegion('us')?.name).toBe('United States');
    expect(findRegion('narnia')).toBeUndefined();
    expect(findRegion(null)).toBeUndefined();
  });
});
