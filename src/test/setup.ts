import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { useFavourites } from '../stores/favourites';

afterEach(() => {
  cleanup();
  localStorage.clear();
  useFavourites.setState({ favourites: [] });
});
