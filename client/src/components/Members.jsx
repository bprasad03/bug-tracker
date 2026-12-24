import { useAuth } from '../context/AuthContext.jsx';
import { isAdmin } from '../utils/permissions.js';
import { AddMemberForm } from './AddMemberForm.jsx';
import { MemberRow } from './MemberRow.jsx';

export function Members({ project, onChange }) {
  const { user } = useAuth();
  const canManage = isAdmin(user);

  return (
    <section className="card" aria-labelledby="members-heading">
      <h2 id="members-heading">Members ({project.members.length})</h2>
      {project.members.length === 0 && <p className="muted">No members yet.</p>}
      <ul className="member-list">
        {project.members.map((member) => (
          <MemberRow
            key={member._id}
            project={project}
            member={member}
            canRemove={canManage}
            onChange={onChange}
          />
        ))}
      </ul>
      {canManage && <AddMemberForm project={project} onChange={onChange} />}
    </section>
  );
}
