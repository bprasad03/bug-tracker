import { Link } from 'react-router-dom';
import { ArchiveButton } from '../components/ArchiveButton.jsx';
import { LoadError, Loading } from '../components/Feedback.jsx';
import { Members } from '../components/Members.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useProject } from '../hooks/useProject.js';
import { canReportBugs, isAdmin } from '../utils/permissions.js';

export function ProjectDetails() {
  const { user } = useAuth();
  const { project, setProject, error, retry } = useProject();

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!project) return <Loading />;

  const isArchived = project.status === 'archived';

  return (
    <>
      <title>{`${project.name} · Bug Tracker`}</title>
      <div className="page-header">
        <div>
          <h1>{project.name}</h1>
          <div className="badges">
            <span className="issue-key">{project.key}</span>
            {isArchived && <span className="badge badge--closed">Archived</span>}
          </div>
        </div>
        <div className="actions">
          <Link to={`/bugs?project=${project._id}`} className="button">
            View bugs
          </Link>
          {canReportBugs(user) && !isArchived && (
            <Link to={`/bugs/new?project=${project._id}`} className="button">
              Report bug here
            </Link>
          )}
          {isAdmin(user) && (
            <>
              <Link to={`/projects/${project._id}/edit`} className="button">
                Edit
              </Link>
              <ArchiveButton project={project} onChange={setProject} />
            </>
          )}
        </div>
      </div>
      {isArchived && <p>This project is archived. Its bugs are kept, but no new ones can be added.</p>}
      {project.description && <p className="user-text">{project.description}</p>}
      <Members project={project} onChange={setProject} />
    </>
  );
}
