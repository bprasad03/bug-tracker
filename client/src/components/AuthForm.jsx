import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useFocusFirstError } from '../hooks/useFocusFirstError.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ActionError } from './Feedback.jsx';
import { FormField } from './FormField.jsx';

/**
 * Shared by the login and register pages.
 * `fields` lists the inputs. `otherPage` is the link shown under the form.
 */
export function AuthForm({ title, fields, submitLabel, onSubmit, otherPage }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((field) => [field.name, ''])),
  );
  const { setUser } = useAuth();
  const { isSubmitting, error, submit } = useSubmit();
  const formRef = useFocusFirstError(error);
  const location = useLocation();

  function handleSubmit(event) {
    event.preventDefault();
    submit(async () => setUser(await onSubmit(values)));
  }

  return (
    <main className="auth">
      <title>{`${title} · Bug Tracker`}</title>
      <p className="brand">
        <img src="/favicon.svg" alt="" width="26" height="26" />
        Bug Tracker
      </p>
      <form ref={formRef} className="card form" onSubmit={handleSubmit} noValidate>
        <h1>{title}</h1>
        {fields.map((field) => (
          <FormField
            key={field.name}
            {...field}
            required
            value={values[field.name]}
            error={error?.errors[field.name]}
            onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
          />
        ))}
        <ActionError error={error} />
        <button type="submit" className="button button--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Please wait…' : submitLabel}
        </button>
      </form>
      <p>
        {otherPage.question}{' '}
        <Link to={otherPage.to} state={location.state}>
          {otherPage.label}
        </Link>
      </p>
    </main>
  );
}
