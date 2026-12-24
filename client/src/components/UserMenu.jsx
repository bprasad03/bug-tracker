import { useNavigate } from 'react-router-dom';
import { logout } from '../api/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSubmit } from '../hooks/useSubmit.js';
import { ROLE_LABELS } from '../utils/labels.js';
import { ActionError } from './Feedback.jsx';

export function UserMenu() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const { isSubmitting, error, submit } = useSubmit();

  function handleLogout() {
    // Otherwise the next person to log in would land on this user's page.
    navigate('/');
    submit(async () => {
      await logout();
      setUser(null);
    });
  }

  return (
    <div className="user-menu">
      <p>
        {user.name}
        <span className="muted">{ROLE_LABELS[user.role]}</span>
      </p>
      <button type="button" className="button" disabled={isSubmitting} onClick={handleLogout}>
        Log out
      </button>
      <ActionError error={error} />
    </div>
  );
}
