import { updateUser } from '../api/users.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ROLE_LABELS } from '../utils/labels.js';
import { ActionError } from './Feedback.jsx';
import { SelectField } from './SelectField.jsx';

export function UserRow({ user, isSelf, onChange }) {
  const { isSubmitting, error, submit } = useSubmit();
  const save = (changes) => submit(async () => onChange(await updateUser(user._id, changes)));
  const isLocked = isSelf || isSubmitting;

  return (
    <li className="user-row">
      <div className="user-row__person">
        <strong>{user.name}</strong>
        {isSelf && ' (you)'}
        {!user.isActive && <span className="badge badge--closed">Deactivated</span>}
        <p className="muted">{user.email}</p>
      </div>
      <SelectField
        label="Role"
        aria-label={`Role of ${user.name}`}
        options={ROLE_LABELS}
        value={user.role}
        disabled={isLocked}
        onChange={(event) => save({ role: event.target.value })}
      />
      <button
        type="button"
        className="button"
        aria-label={`${user.isActive ? 'Deactivate' : 'Activate'} ${user.name}`}
        disabled={isLocked}
        onClick={() => save({ isActive: !user.isActive })}
      >
        {user.isActive ? 'Deactivate' : 'Activate'}
      </button>
      <ActionError error={error} />
    </li>
  );
}
