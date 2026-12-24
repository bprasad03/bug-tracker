import { getUsers } from '../api/users.js';
import { LoadError, Loading } from '../components/Feedback.jsx';
import { UserRow } from '../components/UserRow.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetch } from '../hooks/useFetch.js';

export function Users() {
  const { user: currentUser } = useAuth();
  const { data: users, setData: setUsers, error, retry } = useFetch(getUsers);

  function replaceUser(changed) {
    setUsers(users.map((user) => (user._id === changed._id ? changed : user)));
  }

  return (
    <>
      <title>Users · Bug Tracker</title>
      <h1>Users</h1>
      <p className="muted">
        New accounts start as reporters. Deactivated users are logged out and cannot log in.
      </p>
      {!users && !error && <Loading />}
      {error && <LoadError error={error} onRetry={retry} />}
      {users && (
        <ul className="card user-list">
          {users.map((user) => (
            <UserRow
              key={user._id}
              user={user}
              isSelf={user._id === currentUser._id}
              onChange={replaceUser}
            />
          ))}
        </ul>
      )}
    </>
  );
}
