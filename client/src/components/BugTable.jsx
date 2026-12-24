import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate.js';
import { PriorityBadge, StatusBadge } from './Badges.jsx';

export function BugTable({ bugs }) {
  return (
    <div className="card card--flush">
      <table className="bug-table">
        <thead>
          <tr>
            <th scope="col">Key</th>
            <th scope="col">Title</th>
            <th scope="col">Status</th>
            <th scope="col">Priority</th>
            <th scope="col">Assignee</th>
            <th scope="col">Reported</th>
          </tr>
        </thead>
        <tbody>
          {bugs.map((bug) => (
            <tr key={bug._id}>
              <td className="issue-key">{bug.issueKey}</td>
              <td className="bug-table__title">
                <Link to={`/bugs/${bug._id}`}>{bug.title}</Link>
              </td>
              <td>
                <StatusBadge status={bug.status} />
              </td>
              <td>
                <PriorityBadge priority={bug.priority} />
              </td>
              <td>{bug.assignee?.name ?? <span className="muted">Unassigned</span>}</td>
              <td className="muted">{formatDate(bug.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
