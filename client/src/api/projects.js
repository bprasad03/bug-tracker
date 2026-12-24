import { client } from './client.js';

export const getProjects = (signal) => client.get('/projects', { signal });
export const getProject = (id, signal) => client.get(`/projects/${id}`, { signal });
export const createProject = (project) => client.post('/projects', project);
export const updateProject = (id, changes) => client.patch(`/projects/${id}`, changes);
export const archiveProject = (id) => client.delete(`/projects/${id}`);

export const addMember = (id, userId) => client.post(`/projects/${id}/members`, { userId });
export const removeMember = (id, userId) => client.delete(`/projects/${id}/members/${userId}`);
