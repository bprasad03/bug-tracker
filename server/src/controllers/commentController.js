import { findBugOrFail } from '../utils/findBugOrFail.js';
import { HttpError } from '../utils/HttpError.js';

export async function addComment(req, res) {
  const bug = await findBugOrFail(req.params.id);
  bug.comments.push({ author: req.body?.author, text: req.body?.text });
  res.status(201).json(await bug.save());
}

export async function deleteComment(req, res) {
  const bug = await findBugOrFail(req.params.id);
  const comment = bug.comments.id(req.params.commentId);
  if (!comment) throw new HttpError(404, 'Comment not found');
  comment.deleteOne();
  res.json(await bug.save());
}
