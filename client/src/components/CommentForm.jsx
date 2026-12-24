import { useState } from 'react';
import { addComment } from '../api/bugs.js';
import { useFocusFirstError } from '../hooks/useFocusFirstError.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ActionError } from './Feedback.jsx';
import { FormField } from './FormField.jsx';

export function CommentForm({ bugId, onChange }) {
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const { isSubmitting, error, submit } = useSubmit();
  const formRef = useFocusFirstError(error);

  function handleSubmit(event) {
    event.preventDefault();
    submit(async () => {
      onChange(await addComment(bugId, { author, text }));
      setText('');
    });
  }

  return (
    <form ref={formRef} className="form" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Your name"
        required
        value={author}
        error={error?.errors.author}
        onChange={(event) => setAuthor(event.target.value)}
      />
      <FormField
        as="textarea"
        rows="3"
        label="Comment"
        required
        value={text}
        error={error?.errors.text}
        onChange={(event) => setText(event.target.value)}
      />
      <ActionError error={error} />
      <div className="actions">
        <button type="submit" className="button button--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Adding…' : 'Add comment'}
        </button>
      </div>
    </form>
  );
}
