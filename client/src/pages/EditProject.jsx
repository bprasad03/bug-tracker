import { useNavigate } from 'react-router-dom';
import { updateProject } from '../api/projects.js';
import { LoadError, Loading } from '../components/Feedback.jsx';
import { ProjectForm } from '../components/ProjectForm.jsx';
import { useProject } from '../hooks/useProject.js';

export function EditProject() {
  const { project, error, retry } = useProject();
  const navigate = useNavigate();

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!project) return <Loading />;

  const detailsPath = `/projects/${project._id}`;

  async function handleSubmit({ name, description }) {
    await updateProject(project._id, { name, description });
    navigate(detailsPath, { replace: true });
  }

  return (
    <div className="narrow">
      <title>Edit project · Bug Tracker</title>
      <h1>Edit project</h1>
      <ProjectForm
        project={project}
        submitLabel="Save changes"
        cancelTo={detailsPath}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
