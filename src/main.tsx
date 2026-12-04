import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import './index.css';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ShowPage from './pages/ShowPage';
import FavouritesPage from './pages/FavouritesPage';
import NotFoundPage from './pages/NotFoundPage';
import { ApiError } from './api/tvmaze';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A 404 won't succeed on a retry, so only retry other failures.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status === 404) && failureCount < 3,
    },
  },
});

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="shows/:id" element={<ShowPage />} />
            <Route path="favourites" element={<FavouritesPage />} />
            <Route path="faves" element={<Navigate to="/favourites" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
