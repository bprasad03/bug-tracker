import { useState } from 'react';
import { addMember } from '../api/projects.js';
import { getUsers } from '../api/users.js';
import { useFetch } from '../hooks/useFetch.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ROLE_LABELS } from '../utils/labels.js';
import { ActionError } from './Feedback.jsx';
import { SelectField } from './SelectField.jsx';

export function AddMemberForm({ project, onChange }) {
  const [userId, setUserId] = useState('');
  const { data: users, error: loadError } = useFetch(getUsers);
  const { isSubmitting, error, submit } = useSubmit();

  const memberIds = project.members.map((member) => member._id);
  const candidates = users?.filter((user) => user.isActive && !memberIds.includes(user._id)) ?? [];
  const options = Object.fromEntries(
    candidates.map((user) => [user._id, `${user.name} (${ROLE_LABELS[user.role]})`]),
  );

  function handleSubmit(event) {
    event.preventDefault();
    submit(async () => {
      onChange(await addMember(project._id, userId));
      setUserId('');
    });
  }

  return (
    <form className="inline-form" onSubmit={handleSubmit}>
      <SelectField
        label="Add a member"
        placeholder={users && candidates.length === 0 ? 'Everyone is a member' : 'Choose a person'}
        options={options}
        value={userId}
        error={error?.errors.userId}
        onChange={(event) => setUserId(event.target.value)}
      />
      <button type="submit" className="button" disabled={isSubmitting || !userId}>
        Add
      </button>
      <ActionError error={error ?? loadError} />
    </form>
  );
}
