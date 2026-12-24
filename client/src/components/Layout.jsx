import { Link, NavLink, Outlet } from 'react-router-dom';

export function Layout() {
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
          </nav>
          <Link to="/bugs/new" className="button button--primary">
            Report bug
          </Link>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
