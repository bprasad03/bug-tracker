import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { canReportBugs, isAdmin } from '../utils/permissions.js';
import { UserMenu } from './UserMenu.jsx';

export function Layout() {
  const { user } = useAuth();

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand">
            <img src="/favicon.svg" alt="" width="26" height="26" />
            Bug Tracker
          </Link>
          <nav aria-label="Main" className="site-nav">
            <NavLink to="/" end>
              Dashboard
            </NavLink>
            <NavLink to="/bugs" end>
              Bugs
            </NavLink>
            <NavLink to="/projects">Projects</NavLink>
            {isAdmin(user) && <NavLink to="/users">Users</NavLink>}
          </nav>
          {canReportBugs(user) && (
            <Link to="/bugs/new" className="button button--primary">
              Report bug
            </Link>
          )}
          <UserMenu />
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
