import { Outlet } from 'react-router';
import Header from './Header';

const Layout = () => (
  <>
    <Header />
    <main>
      <Outlet />
    </main>
    <footer className="footer">
      Show data from <a href="https://www.tvmaze.com/">TVMaze</a>.
    </footer>
  </>
);

export default Layout;
