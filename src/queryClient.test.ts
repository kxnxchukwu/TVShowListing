import { describe, expect, it } from 'vitest';
import { ApiError } from './api/tvmaze';
import { shouldRetry } from './queryClient';

describe('shouldRetry', () => {
  it('does not retry a 404, which will never succeed', () => {
    expect(shouldRetry(0, new ApiError('Not found', 404))).toBe(false);
  });

  it('retries other failures up to three times', () => {
    const error = new ApiError('Server error', 500);
    expect(shouldRetry(2, error)).toBe(true);
    expect(shouldRetry(3, error)).toBe(false);
    expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true);
  });
});
