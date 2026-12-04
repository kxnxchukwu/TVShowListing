import { Link } from 'react-router';

const NotFoundPage = () => (
  <>
    <title>Episodic: page not found</title>
    <h1>Page not found</h1>
    <p>We couldn't find that page or show.</p>
    <Link to="/">Go to the home page</Link>
  </>
);

export default NotFoundPage;
