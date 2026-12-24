import { client } from './client.js';

export const getStats = (signal) => client.get('/stats', { signal });

export const getBugs = (params, signal) => client.get('/bugs', { params, signal });
export const getBug = (id, signal) => client.get(`/bugs/${id}`, { signal });
export const createBug = (bug) => client.post('/bugs', bug);
export const updateBug = (id, bug) => client.put(`/bugs/${id}`, bug);
export const updateBugStatus = (id, status) => client.patch(`/bugs/${id}/status`, { status });
export const deleteBug = (id) => client.delete(`/bugs/${id}`);

export const addComment = (id, comment) => client.post(`/bugs/${id}/comments`, comment);
export const deleteComment = (id, commentId) => client.delete(`/bugs/${id}/comments/${commentId}`);
