import { client } from './client.js';

export const register = (account) => client.post('/auth/register', account);
export const login = (credentials) => client.post('/auth/login', credentials);
export const logout = () => client.post('/auth/logout');

/** Resolves to null when nobody is logged in, because that is not an error. */
export async function getCurrentUser(signal) {
  try {
    return await client.get('/auth/me', { signal });
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}
