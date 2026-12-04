import { describe, expect, it } from 'vitest';
import { mergeSchedules } from './schedule';
import { makeScheduled, makeShow } from '../test/tvmaze';

describe('mergeSchedules', () => {
  it('lists an episode in both countries only once', () => {
    const shared = makeScheduled('20:00', makeShow({ name: 'Shared' }));
    expect(mergeSchedules([[shared], [shared]])).toEqual([shared]);
  });

  it('leaves out news and talk shows', () => {
    const drama = makeScheduled('21:00', makeShow({ type: 'Scripted' }));
    const news = makeScheduled('18:00', makeShow({ type: 'News' }));
    const talk = makeScheduled('22:00', makeShow({ type: 'Talk Show' }));
    expect(mergeSchedules([[drama, news], [talk]])).toEqual([drama]);
  });

  it('sorts by air time, then by show name', () => {
    const late = makeScheduled('21:00', makeShow({ name: 'Alpha' }));
    const earlyB = makeScheduled('19:00', makeShow({ name: 'Bravo' }));
    const earlyA = makeScheduled('19:00', makeShow({ name: 'Alpha' }));
    expect(mergeSchedules([[late, earlyB], [earlyA]])).toEqual([earlyA, earlyB, late]);
  });
});
