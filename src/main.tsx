import { StrictMode } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import Header from './Components/Header';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import HomePage from './Pages/Homepage';
import FavPage from './Pages/FavPage';
import { BrowserRouter, Routes, Route } from 'react-router';

const queryClient = new QueryClient();

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/faves" element={<FavPage />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
);
