import { removeMember } from '../api/projects.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { ROLE_LABELS } from '../utils/labels.js';
import { ActionError } from './Feedback.jsx';

export function MemberRow({ project, member, canRemove, onChange }) {
  const { isSubmitting, error, submit } = useSubmit();
  const remove = async () => onChange(await removeMember(project._id, member._id));

  return (
    <li>
      <p>
        <strong>{member.name}</strong> <span className="muted">{ROLE_LABELS[member.role]}</span>
      </p>
      {canRemove && (
        <button
          type="button"
          className="button button--small"
          aria-label={`Remove ${member.name}`}
          disabled={isSubmitting}
          onClick={() => submit(remove)}
        >
          Remove
        </button>
      )}
      <ActionError error={error} />
    </li>
  );
}
