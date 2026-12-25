import { useState } from 'react';
import { updateBugStatus } from '../api/bugs.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { STATUS_LABELS } from '../utils/labels.js';
import { ActionError } from './Feedback.jsx';
import { SelectField } from './SelectField.jsx';

export function StatusForm({ bug, onChange }) {
  const [status, setStatus] = useState(bug.status);
  const { isSubmitting, error, submit } = useSubmit();

  function handleSubmit(event) {
    event.preventDefault();
    submit(async () => onChange(await updateBugStatus(bug._id, status)));
  }

  return (
    <form className="status-form" onSubmit={handleSubmit}>
      <SelectField
        label="Change status"
        options={STATUS_LABELS}
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      />
      <button type="submit" className="button" disabled={isSubmitting || status === bug.status}>
        {isSubmitting ? 'Updating…' : 'Update status'}
      </button>
      {/* The status cannot be changed while the bug is assigned to someone who cannot work on it. */}
      <ActionError
        error={error?.errors.assignee ? { message: error.errors.assignee } : error}
      />
    </form>
  );
}
