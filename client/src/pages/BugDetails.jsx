import { Link, useNavigate } from 'react-router-dom';
import { deleteBug } from '../api/bugs.js';
import { PriorityBadge, StatusBadge } from '../components/Badges.jsx';
import { Comments } from '../components/Comments.jsx';
import { DeleteButton } from '../components/DeleteButton.jsx';
import { LoadError, Loading } from '../components/Feedback.jsx';
import { StatusForm } from '../components/StatusForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useBug } from '../hooks/useBug.js';
import { formatDateTime } from '../utils/formatDate.js';
import { canChangeStatus, isAdmin } from '../utils/permissions.js';
import { personName } from '../utils/personName.js';

export function BugDetails() {
  const { bug, setBug, error, retry } = useBug();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!bug) return <Loading />;

  async function handleDelete() {
    await deleteBug(bug._id);
    navigate('/bugs', { replace: true });
  }

  return (
    <>
      <title>{`${bug.title} · Bug Tracker`}</title>
      <div className="page-header">
        <div>
          {bug.issueKey && <p className="issue-key">{bug.issueKey}</p>}
          <h1>{bug.title}</h1>
          <div className="badges">
            <StatusBadge status={bug.status} />
            <PriorityBadge priority={bug.priority} />
          </div>
        </div>
        {isAdmin(user) && (
          <div className="actions">
            <Link to={`/bugs/${bug._id}/edit`} className="button">
              Edit
            </Link>
            <DeleteButton
              label="Delete"
              title="Delete this bug?"
              message={`"${bug.title}" and its comments will be removed permanently.`}
              onDelete={handleDelete}
            />
          </div>
        )}
      </div>
      <div className="details">
        <div className="details__main">
          <section className="card">
            <h2>Description</h2>
            <p className="user-text">{bug.description}</p>
            {bug.stepsToReproduce && (
              <>
                <h2>Steps to reproduce</h2>
                <p className="user-text">{bug.stepsToReproduce}</p>
              </>
            )}
          </section>
          <Comments bug={bug} onChange={setBug} />
        </div>
        <aside className="card details__side" aria-label="Bug information">
          {canChangeStatus(user, bug) && <StatusForm bug={bug} onChange={setBug} />}
          <BugFacts bug={bug} />
        </aside>
      </div>
    </>
  );
}

function BugFacts({ bug }) {
  return (
    <dl className="facts">
      <dt>Project</dt>
      <dd>
        {bug.project ? (
          <Link to={`/projects/${bug.project._id}`}>{bug.project.name}</Link>
        ) : (
          'No project'
        )}
      </dd>
      <dt>Reporter</dt>
      <dd>{personName(bug.reporter)}</dd>
      <dt>Assignee</dt>
      <dd>{bug.assignee?.name ?? 'Unassigned'}</dd>
      <dt>Reported</dt>
      <dd>{formatDateTime(bug.createdAt)}</dd>
      <dt>Last updated</dt>
      <dd>{formatDateTime(bug.updatedAt)}</dd>
      {bug.resolvedAt && (
        <>
          <dt>Resolved</dt>
          <dd>{formatDateTime(bug.resolvedAt)}</dd>
        </>
      )}
    </dl>
  );
}
