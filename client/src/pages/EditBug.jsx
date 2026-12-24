import { useNavigate } from 'react-router-dom';
import { updateBug } from '../api/bugs.js';
import { getProjects } from '../api/projects.js';
import { BugForm } from '../components/BugForm.jsx';
import { LoadError, Loading } from '../components/Feedback.jsx';
import { useBug } from '../hooks/useBug.js';
import { useFetch } from '../hooks/useFetch.js';

export function EditBug() {
  const { bug, error, retry } = useBug();
  const { data: projects, error: projectsError, retry: retryProjects } = useFetch(getProjects);
  const navigate = useNavigate();

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (projectsError) return <LoadError error={projectsError} onRetry={retryProjects} />;
  if (!bug || !projects) return <Loading />;

  const detailsPath = `/bugs/${bug._id}`;

  async function handleSubmit(values) {
    await updateBug(bug._id, values);
    navigate(detailsPath, { replace: true });
  }

  return (
    <div className="narrow">
      <title>Edit bug · Bug Tracker</title>
      <h1>Edit bug</h1>
      <BugForm
        bug={bug}
        projects={projects}
        submitLabel="Save changes"
        cancelTo={detailsPath}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
