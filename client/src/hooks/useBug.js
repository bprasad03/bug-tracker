import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getBug } from '../api/bugs.js';
import { useFetch } from './useFetch.js';

/** Loads the bug whose ID is in the current URL. */
export function useBug() {
  const { id } = useParams();
  const load = useCallback((signal) => getBug(id, signal), [id]);
  const { data: bug, setData: setBug, error, retry } = useFetch(load);
  return { bug, setBug, error, retry };
}
