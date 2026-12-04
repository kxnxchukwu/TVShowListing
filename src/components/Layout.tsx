import { Outlet } from 'react-router';
import Header from './Header';

const Layout = () => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-12 sm:px-6 sm:pt-10">
      <Outlet />
    </main>
    <footer className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <p className="border-t border-line py-6 text-sm text-ink-muted">
        Show data from{' '}
        <a href="https://www.tvmaze.com/" className="text-ink underline-offset-4 hover:underline">
          TVMaze
        </a>
        .
      </p>
    </footer>
  </div>
);

export default Layout;
