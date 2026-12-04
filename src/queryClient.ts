import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api/tvmaze';

/** A 404 won't succeed on a retry, so only other failures are retried. */
export const shouldRetry = (failureCount: number, error: Error) =>
  !(error instanceof ApiError && error.status === 404) && failureCount < 3;

export const createQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: shouldRetry } } });
