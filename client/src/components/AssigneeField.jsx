import { getUsers } from '../api/users.js';
import { useFetch } from '../hooks/useFetch.js';
import { SelectField } from './SelectField.jsx';

const canBeAssigned = (user) => user.isActive && user.role !== 'reporter';

/** `current` stays selectable even if that person can no longer be given new bugs. */
export function AssigneeField({ current, error, ...fieldProps }) {
  const { data: users, error: loadError } = useFetch(getUsers);
  const people = users?.filter(canBeAssigned) ?? [];
  const options = Object.fromEntries(
    [current, ...people].filter(Boolean).map((user) => [user._id, user.name]),
  );

  return (
    <SelectField
      label="Assignee"
      placeholder="Unassigned"
      options={options}
      error={error ?? (loadError && 'Could not load the list of people')}
      {...fieldProps}
    />
  );
}
