import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import ShowPage from './pages/ShowPage';
import FavouritesPage from './pages/FavouritesPage';
import NotFoundPage from './pages/NotFoundPage';

/** Every page of the app. Kept apart from the router so tests can supply their own. */
const App = () => (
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
);

export default App;
