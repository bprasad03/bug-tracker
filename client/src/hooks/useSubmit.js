import { useState } from 'react';

/** Tracks the progress and error of an action that changes data. */
export function useSubmit() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  async function submit(action) {
    setIsSubmitting(true);
    setError(null);
    try {
      await action();
    } catch (failure) {
      setError(failure);
    } finally {
      setIsSubmitting(false);
    }
  }

  return { isSubmitting, error, submit };
}
