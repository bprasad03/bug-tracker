import { useNavigate, useSearchParams } from 'react-router-dom';
import { createBug } from '../api/bugs.js';
import { getProjects } from '../api/projects.js';
import { BugForm } from '../components/BugForm.jsx';
import { EmptyState, LoadError, Loading } from '../components/Feedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';
import { isAdmin } from '../utils/permissions.js';

export function CreateBug() {
  const { user } = useAuth();
  const { data: projects, error, retry } = useFetch(getProjects);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  async function handleSubmit(values) {
    const bug = await createBug(values);
    navigate(`/bugs/${bug._id}`, { replace: true });
  }

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!projects) return <Loading />;

  const activeProjects = projects.filter((project) => project.status === 'active');
  if (activeProjects.length === 0) {
    return (
      <EmptyState title="You need a project first">
        <p>
          {isAdmin(user)
            ? 'Every bug belongs to a project. Create one on the Projects page.'
            : 'Ask an admin to add you to a project. Then you can report bugs in it.'}
        </p>
      </EmptyState>
    );
  }

  return (
    <div className="narrow">
      <title>Report a bug · Bug Tracker</title>
      <h1>Report a bug</h1>
      <BugForm
        projects={activeProjects}
        initialProjectId={searchParams.get('project')}
        submitLabel="Create bug"
        cancelTo="/bugs"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
