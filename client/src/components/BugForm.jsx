import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useFocusFirstError } from '../hooks/useFocusFirstError.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels.js';
import { isAdmin } from '../utils/permissions.js';
import { AssigneeField } from './AssigneeField.jsx';
import { ActionError } from './Feedback.jsx';
import { FormField } from './FormField.jsx';
import { SelectField } from './SelectField.jsx';

const EMPTY_BUG = {
  title: '',
  description: '',
  stepsToReproduce: '',
  status: 'open',
  priority: 'medium',
  assignee: null,
};

function toFormValues(bug) {
  const values = Object.fromEntries(Object.keys(EMPTY_BUG).map((field) => [field, bug[field]]));
  return { ...values, assignee: bug.assignee?._id ?? '' };
}

/** Used for both creating and editing. The API validates, and its errors appear under the fields. */
export function BugForm({ bug = EMPTY_BUG, submitLabel, cancelTo, onSubmit }) {
  const [values, setValues] = useState(() => toFormValues(bug));
  const { user } = useAuth();
  const { isSubmitting, error, submit } = useSubmit();
  const formRef = useFocusFirstError(error);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    submit(() => onSubmit({ ...values, assignee: values.assignee || null }));
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: error?.errors[name],
    onChange: handleChange,
  });

  return (
    <form ref={formRef} className="card form" onSubmit={handleSubmit} noValidate>
      <FormField label="Title" required {...fieldProps('title')} />
      <FormField as="textarea" rows="5" label="Description" required {...fieldProps('description')} />
      <FormField
        as="textarea"
        rows="4"
        label="Steps to reproduce"
        {...fieldProps('stepsToReproduce')}
      />
      <div className="form__row">
        <SelectField label="Priority" options={PRIORITY_LABELS} {...fieldProps('priority')} />
        {isAdmin(user) && (
          <>
            <SelectField label="Status" options={STATUS_LABELS} {...fieldProps('status')} />
            <AssigneeField current={bug.assignee} {...fieldProps('assignee')} />
          </>
        )}
      </div>
      <ActionError error={error} />
      <div className="actions">
        <button type="submit" className="button button--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
        <Link to={cancelTo} className="button">
          Cancel
        </Link>
      </div>
    </form>
  );
}
