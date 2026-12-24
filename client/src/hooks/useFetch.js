import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data when the component mounts and whenever `load` changes.
 * `load` receives an AbortSignal and must be stable (module-level or useCallback).
 */
export function useFetch(load) {
  const [state, setState] = useState({ data: null, error: null, isLoading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const update = (changes) => {
      if (!controller.signal.aborted) setState((current) => ({ ...current, ...changes }));
    };

    update({ error: null, isLoading: true });
    load(controller.signal).then(
      (data) => update({ data, isLoading: false }),
      (error) => update({ data: null, error, isLoading: false }),
    );

    return () => controller.abort();
  }, [load, attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);
  const setData = useCallback((data) => setState((current) => ({ ...current, data })), []);

  return { ...state, retry, setData };
}
