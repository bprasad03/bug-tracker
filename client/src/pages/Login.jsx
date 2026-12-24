import { login } from '../api/auth.js';
import { AuthForm } from '../components/AuthForm.jsx';

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'username' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
];

export function Login() {
  return (
    <AuthForm
      title="Log in"
      fields={FIELDS}
      submitLabel="Log in"
      onSubmit={login}
      otherPage={{ question: 'New here?', to: '/register', label: 'Create an account' }}
    />
  );
}
