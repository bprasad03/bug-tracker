import { useState } from 'react';
import { useSubmit } from '../hooks/useSubmit.js';
import { ConfirmDialog } from './ConfirmDialog.jsx';

/** A button that asks for confirmation before it runs `onDelete`. */
export function DeleteButton({ label, title, message, className = 'button', onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const { isSubmitting, error, submit } = useSubmit();

  return (
    <>
      <button
        type="button"
        className={`${className} button--danger-text`}
        onClick={() => setIsOpen(true)}
      >
        {label}
      </button>
      {isOpen && (
        <ConfirmDialog
          title={title}
          message={message}
          confirmLabel="Delete"
          isBusy={isSubmitting}
          error={error}
          onConfirm={() => submit(onDelete)}
          onCancel={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
