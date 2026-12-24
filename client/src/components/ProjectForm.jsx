import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFocusFirstError } from '../hooks/useFocusFirstError.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ActionError } from './Feedback.jsx';
import { FormField } from './FormField.jsx';

/** Used for both creating and editing. The key can only be chosen when creating. */
export function ProjectForm({ project, submitLabel, cancelTo, onSubmit }) {
  const [values, setValues] = useState({
    name: project?.name ?? '',
    key: project?.key ?? '',
    description: project?.description ?? '',
  });
  const { isSubmitting, error, submit } = useSubmit();
  const formRef = useFocusFirstError(error);

  function handleSubmit(event) {
    event.preventDefault();
    submit(() => onSubmit(values));
  }

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: error?.errors[name],
    onChange: (event) => setValues({ ...values, [name]: event.target.value }),
  });

  return (
    <form ref={formRef} className="card form" onSubmit={handleSubmit} noValidate>
      <FormField label="Name" required {...fieldProps('name')} />
      {!project && (
        <FormField
          label="Key, used in issue numbers such as BT-1. It cannot be changed later"
          required
          {...fieldProps('key')}
        />
      )}
      <FormField as="textarea" rows="3" label="Description" {...fieldProps('description')} />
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
