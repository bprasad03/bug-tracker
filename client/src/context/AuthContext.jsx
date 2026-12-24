import { createContext, useContext, useEffect } from 'react';
import { getCurrentUser } from '../api/auth.js';
import { onLoggedOut } from '../api/client.js';
import { useFetch } from '../hooks/useFetch.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { data: user, setData: setUser, error, isLoading, retry } = useFetch(getCurrentUser);

  useEffect(() => {
    onLoggedOut(() => setUser(null));
  }, [setUser]);

  return (
    <AuthContext value={{ user, setUser, error, isLoading, retry }}>{children}</AuthContext>
  );
}

export const useAuth = () => useContext(AuthContext);
