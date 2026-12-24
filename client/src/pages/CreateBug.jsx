import { useNavigate } from 'react-router-dom';
import { createBug } from '../api/bugs.js';
import { BugForm } from '../components/BugForm.jsx';

export function CreateBug() {
  const navigate = useNavigate();

  async function handleSubmit(values) {
    const bug = await createBug(values);
    navigate(`/bugs/${bug._id}`, { replace: true });
  }

  return (
    <div className="narrow">
      <title>Report a bug · Bug Tracker</title>
      <h1>Report a bug</h1>
      <BugForm submitLabel="Create bug" cancelTo="/bugs" onSubmit={handleSubmit} />
    </div>
  );
}
