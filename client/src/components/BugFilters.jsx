import { useAuth } from '../context/AuthContext.jsx';
import { PRIORITY_LABELS, SORT_LABELS, STATUS_LABELS } from '../utils/labels.js';
import { canBeAssigned } from '../utils/permissions.js';
import { FormField } from './FormField.jsx';
import { SelectField } from './SelectField.jsx';

/** `filters` comes from the URL. `onChange` receives only the values that changed. */
export function BugFilters({ filters, projects, onChange, onClear }) {
  const { user } = useAuth();
  const hasFilters = Boolean(
    filters.q || filters.project || filters.status || filters.priority || filters.assignedToMe,
  );

  function handleSearch(event) {
    event.preventDefault();
    onChange({ q: new FormData(event.target).get('q').trim() });
  }

  const selectProps = (name) => ({
    value: filters[name] ?? '',
    onChange: (event) => onChange({ [name]: event.target.value }),
  });

  return (
    <div className="card filters">
      <form className="filters__search" role="search" onSubmit={handleSearch}>
        {/* The key resets the input when the search changes through the URL. */}
        <FormField
          key={filters.q}
          type="search"
          name="q"
          label="Search title, description or issue key"
          defaultValue={filters.q}
        />
        <button type="submit" className="button">
          Search
        </button>
      </form>
      <SelectField
        label="Project"
        options={Object.fromEntries(projects.map(({ _id, name }) => [_id, name]))}
        placeholder="All projects"
        {...selectProps('project')}
      />
      <SelectField
        label="Status"
        options={STATUS_LABELS}
        placeholder="All statuses"
        {...selectProps('status')}
      />
      <SelectField
        label="Priority"
        options={PRIORITY_LABELS}
        placeholder="All priorities"
        {...selectProps('priority')}
      />
      <SelectField
        label="Sort by"
        options={SORT_LABELS}
        value={filters.sort ?? 'newest'}
        onChange={(event) => onChange({ sort: event.target.value })}
      />
      {/* Reporters are never assigned bugs, so the filter would always be empty for them. */}
      {canBeAssigned(user) && (
        <label className="filters__checkbox">
          <input
            type="checkbox"
            checked={filters.assignedToMe === 'true'}
            onChange={(event) => onChange({ assignedToMe: event.target.checked ? 'true' : '' })}
          />
          Assigned to me
        </label>
      )}
      {hasFilters && (
        <button type="button" className="button" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  );
}
