import { register } from '../api/auth.js';
import { AuthForm } from '../components/AuthForm.jsx';

const FIELDS = [
  { name: 'name', label: 'Name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
  {
    name: 'password',
    label: 'Password, at least 8 characters',
    type: 'password',
    autoComplete: 'new-password',
  },
];

export function Register() {
  return (
    <AuthForm
      title="Create an account"
      fields={FIELDS}
      submitLabel="Create account"
      onSubmit={register}
      otherPage={{ question: 'Already have an account?', to: '/login', label: 'Log in' }}
    />
  );
}
