import { getUsers } from '../api/users.js';
import { useFetch } from '../hooks/useFetch.js';
import { SelectField } from './SelectField.jsx';

/** Offers admins, and developers who are in the project. A bug without a project has no limit. */
function canBeAssigned(user, project) {
  if (!user.isActive || user.role === 'reporter') return false;
  if (user.role === 'admin' || !project) return true;
  return project.members.some((member) => member._id === user._id);
}

/** `current` stays selectable even if that person can no longer be given new bugs. */
export function AssigneeField({ current, project, error, ...fieldProps }) {
  const { data: users, error: loadError } = useFetch(getUsers);
  const people = users?.filter((user) => canBeAssigned(user, project)) ?? [];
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
