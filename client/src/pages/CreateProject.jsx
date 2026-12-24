import { useNavigate } from 'react-router-dom';
import { createProject } from '../api/projects.js';
import { ProjectForm } from '../components/ProjectForm.jsx';

export function CreateProject() {
  const navigate = useNavigate();

  async function handleSubmit(values) {
    const project = await createProject(values);
    navigate(`/projects/${project._id}`, { replace: true });
  }

  return (
    <div className="narrow">
      <title>New project · Bug Tracker</title>
      <h1>New project</h1>
      <ProjectForm submitLabel="Create project" cancelTo="/projects" onSubmit={handleSubmit} />
    </div>
  );
}
