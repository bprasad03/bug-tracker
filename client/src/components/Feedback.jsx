export function Loading() {
  return (
    <p className="feedback" role="status">
      <span className="spinner" aria-hidden="true" />
      Loading…
    </p>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="feedback">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

/** Shown in place of content that could not be loaded. */
export function LoadError({ error, onRetry }) {
  // Asking again cannot fix a bad address or a missing bug.
  const canRetry = !error.status || error.status >= 500;

  return (
    <div className="feedback" role="alert">
      <h2>{error.message}</h2>
      {canRetry && (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/** Shown next to a form or button whose action failed. */
export function ActionError({ error }) {
  if (!error) return null;
  return (
    <p className="action-error" role="alert">
      {error.message}
    </p>
  );
}
