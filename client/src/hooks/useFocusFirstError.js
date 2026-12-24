import { useEffect, useRef } from 'react';

/** Returns a form ref. After a failed submit, focus moves to the first invalid field. */
export function useFocusFirstError(error) {
  const formRef = useRef(null);

  useEffect(() => {
    if (error) formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [error]);

  return formRef;
}
