import { Link } from 'react-router-dom';

/** Shows a count per value. Each row links to the bug list filtered by that value. */
export function CountList({ title, filterName, counts, labels }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <ul className="count-list">
        {Object.entries(labels).map(([value, label]) => (
          <li key={value}>
            <Link to={`/bugs?${filterName}=${value}`}>
              <span className={`badge badge--${value}`}>{label}</span>
              <strong>{counts[value]}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
