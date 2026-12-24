import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getProject } from '../api/projects.js';
import { useFetch } from './useFetch.js';

/** Loads the project whose ID is in the current URL. */
export function useProject() {
  const { id } = useParams();
  const load = useCallback((signal) => getProject(id, signal), [id]);
  const { data: project, setData: setProject, error, retry } = useFetch(load);
  return { project, setProject, error, retry };
}
