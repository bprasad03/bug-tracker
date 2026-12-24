import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="feedback">
      <title>Page not found · Bug Tracker</title>
      <h1>Page not found</h1>
      <p>The address may be mistyped, or the page may have moved.</p>
      <Link to="/" className="button button--primary">
        Go to the dashboard
      </Link>
    </div>
  );
}
