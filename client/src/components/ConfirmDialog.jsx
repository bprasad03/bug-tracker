import { useEffect, useId, useRef } from 'react';
import { ActionError } from './Feedback.jsx';

/** Render it to open it. The native dialog element handles focus and the Escape key. */
export function ConfirmDialog({ title, message, confirmLabel, isBusy, error, onConfirm, onCancel }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function handleCancel(event) {
    event.preventDefault();
    onCancel();
  }

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby={titleId} onCancel={handleCancel}>
      <h2 id={titleId}>{title}</h2>
      <p>{message}</p>
      <ActionError error={error} />
      <div className="actions">
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="button button--danger" disabled={isBusy} onClick={onConfirm}>
          {isBusy ? 'Deleting…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
