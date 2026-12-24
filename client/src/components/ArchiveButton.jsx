import { archiveProject, updateProject } from '../api/projects.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ActionError } from './Feedback.jsx';

/** Needs no confirmation, because archiving can be undone with the same button. */
export function ArchiveButton({ project, onChange }) {
  const { isSubmitting, error, submit } = useSubmit();
  const isArchived = project.status === 'archived';

  async function toggle() {
    const changed = isArchived
      ? await updateProject(project._id, { status: 'active' })
      : await archiveProject(project._id);
    onChange(changed);
  }

  return (
    <>
      <button
        type="button"
        className="button"
        disabled={isSubmitting}
        onClick={() => submit(toggle)}
      >
        {isArchived ? 'Restore' : 'Archive'}
      </button>
      <ActionError error={error} />
    </>
  );
}
