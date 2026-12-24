import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { NotFound } from '../pages/NotFound.jsx';
import { LoadError, Loading } from './Feedback.jsx';

/** Sends visitors to the login page, and remembers where they wanted to go. */
export function RequireLogin() {
  const { user, error, isLoading, retry } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loading />;
  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}

/** For the login and register pages. Leaves them as soon as the user is logged in. */
export function GuestsOnly() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <Loading />;
  if (user) return <Navigate to={location.state?.from ?? '/'} replace />;
  return <Outlet />;
}

/** `allow` is one of the checks in utils/permissions.js. */
export function RequirePermission({ allow }) {
  const { user } = useAuth();
  return allow(user) ? <Outlet /> : <NotFound />;
}
