import { canDeleteComment } from '../utils/bugAccess.js';
import { findBugOrFail } from '../utils/findBugOrFail.js';
import { HttpError } from '../utils/HttpError.js';
import { withReferences } from '../utils/withReferences.js';

export async function addComment(req, res) {
  const bug = await findBugOrFail(req.params.id, req.user);
  bug.comments.push({ author: req.user._id, text: req.body?.text });
  // Only the comments are checked, so a bug's assignee never blocks discussing it.
  await bug.save({ validateModifiedOnly: true });
  res.status(201).json(await withReferences(bug));
}

export async function deleteComment(req, res) {
  const bug = await findBugOrFail(req.params.id, req.user);
  const comment = bug.comments.id(req.params.commentId);
  if (!comment) throw new HttpError(404, 'Comment not found');
  if (!canDeleteComment(req.user, comment)) {
    throw new HttpError(403, 'You can only delete your own comments');
  }
  comment.deleteOne();
  await bug.save({ validateModifiedOnly: true });
  res.json(await withReferences(bug));
}
