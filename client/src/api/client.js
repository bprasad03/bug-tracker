import axios from 'axios';

export const client = axios.create({ baseURL: '/api' });

/** Gives every failed request the same shape: { status, message, errors }. */
function toApiError(error) {
  const { status, data } = error.response ?? {};
  return {
    status,
    message: data?.message ?? 'Could not reach the server. Check that it is running.',
    errors: data?.errors ?? {},
  };
}

let handleLoggedOut = () => {};

/** Sets what happens when the server says the user is no longer logged in. */
export function onLoggedOut(handler) {
  handleLoggedOut = handler;
}

client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiError = toApiError(error);
    if (apiError.status === 401) handleLoggedOut();
    return Promise.reject(apiError);
  },
);
