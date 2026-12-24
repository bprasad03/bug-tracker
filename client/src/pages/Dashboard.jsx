import { Link } from 'react-router-dom';
import { getStats } from '../api/bugs.js';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { CountList } from '../components/CountList.jsx';
import { EmptyState, LoadError, Loading } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels.js';
import { formatDate } from '../utils/formatDate.js';
import { canReportBugs } from '../utils/permissions.js';
import { personName } from '../utils/personName.js';

export function Dashboard() {
  const { user } = useAuth();
  const { data: stats, error, retry } = useFetch(getStats);

  return (
    <>
      <title>Dashboard · Bug Tracker</title>
      <h1>Dashboard</h1>
      {!stats && !error && <Loading />}
      {error && <LoadError error={error} onRetry={retry} />}
      {stats?.total === 0 && (
        <EmptyState title="No bugs to show yet">
          {canReportBugs(user) ? (
            <Link to="/bugs/new" className="button button--primary">
              Report a bug
            </Link>
          ) : (
            <p>Bugs appear here when an admin assigns them to you.</p>
          )}
        </EmptyState>
      )}
      {stats?.total > 0 && <Overview stats={stats} />}
    </>
  );
}

function Overview({ stats }) {
  return (
    <div className="dashboard">
      <section className="card dashboard__total">
        <h2>Total bugs</h2>
        <p>{stats.total}</p>
        <Link to="/bugs">View all bugs</Link>
      </section>
      <CountList
        title="By status"
        filterName="status"
        counts={stats.byStatus}
        labels={STATUS_LABELS}
      />
      <CountList
        title="By priority"
        filterName="priority"
        counts={stats.byPriority}
        labels={PRIORITY_LABELS}
      />
      <section className="card dashboard__newest">
        <h2>Newest bugs</h2>
        <ul className="newest-list">
          {stats.newest.map((bug) => (
            <li key={bug._id}>
              <div>
                <Link to={`/bugs/${bug._id}`}>{bug.title}</Link>
                <p className="muted">
                  {bug.issueKey && <span className="issue-key">{bug.issueKey} </span>}
                  {personName(bug.reporter)}, {formatDate(bug.createdAt)}
                </p>
              </div>
              <div className="badges">
                <StatusBadge status={bug.status} />
                <PriorityBadge priority={bug.priority} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
