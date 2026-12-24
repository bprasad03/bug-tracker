import { client } from './client.js';

export const getUsers = (signal) => client.get('/users', { signal });
export const updateUser = (id, changes) => client.patch(`/users/${id}`, changes);
