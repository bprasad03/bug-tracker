import { deleteComment } from '../api/bugs.js';
import { formatDateTime } from '../utils/formatDate.js';
import { CommentForm } from './CommentForm.jsx';
import { DeleteButton } from './DeleteButton.jsx';

export function Comments({ bug, onChange }) {
  return (
    <section className="card" aria-labelledby="comments-heading">
      <h2 id="comments-heading">Comments ({bug.comments.length})</h2>
      {bug.comments.length === 0 && <p className="muted">No comments yet.</p>}
      <ul className="comments">
        {bug.comments.map((comment) => (
          <li key={comment._id}>
            <div className="comments__header">
              <strong>{comment.author}</strong>
              <time dateTime={comment.createdAt} className="muted">
                {formatDateTime(comment.createdAt)}
              </time>
              <DeleteButton
                className="button button--small"
                label="Delete"
                title="Delete this comment?"
                message={`The comment by ${comment.author} will be removed permanently.`}
                onDelete={async () => onChange(await deleteComment(bug._id, comment._id))}
              />
            </div>
            <p className="user-text">{comment.text}</p>
          </li>
        ))}
      </ul>
      <CommentForm bugId={bug._id} onChange={onChange} />
    </section>
  );
}
