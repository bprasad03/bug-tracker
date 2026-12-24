import { Link } from 'react-router-dom';
import { getProjects } from '../api/projects.js';
import { EmptyState, LoadError, Loading } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { isAdmin } from '../utils/permissions.js';

export function Projects() {
  const { user } = useAuth();
  const { data: projects, error, retry } = useFetch(getProjects);

  return (
    <>
      <title>Projects · Bug Tracker</title>
      <div className="page-header">
        <h1>Projects</h1>
        {isAdmin(user) && (
          <Link to="/projects/new" className="button">
            New project
          </Link>
        )}
      </div>
      {!projects && !error && <Loading />}
      {error && <LoadError error={error} onRetry={retry} />}
      {projects?.length === 0 && (
        <EmptyState title="No projects to show yet">
          <p>
            {isAdmin(user)
              ? 'Create a project, then add the people who work on it.'
              : 'Projects appear here when an admin adds you to them.'}
          </p>
        </EmptyState>
      )}
      <ul className="project-grid">
        {projects?.map((project) => (
          <ProjectCard key={project._id} project={project} />
        ))}
      </ul>
    </>
  );
}

function ProjectCard({ project }) {
  return (
    <li className="card">
      <div className="badges">
        <span className="issue-key">{project.key}</span>
        {project.status === 'archived' && <span className="badge badge--closed">Archived</span>}
      </div>
      <h2>
        <Link to={`/projects/${project._id}`}>{project.name}</Link>
      </h2>
      {project.description && <p className="user-text">{project.description}</p>}
      <p className="muted">
        {project.members.length} {project.members.length === 1 ? 'member' : 'members'}
      </p>
    </li>
  );
}
