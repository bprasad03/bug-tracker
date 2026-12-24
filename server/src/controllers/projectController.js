import { Bug, FINISHED_STATUSES } from '../models/Bug.js';
import { Project } from '../models/Project.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { findProjectOrFail, visibleProjects } from '../utils/projectAccess.js';

const PEOPLE = [
  { path: 'owner', select: 'name' },
  { path: 'members', select: 'name role', options: { sort: { name: 1 } } },
];

export async function listProjects(req, res) {
  // "active" sorts before "archived".
  const projects = await Project.find(visibleProjects(req.user))
    .sort({ status: 1, name: 1, _id: 1 })
    .populate(PEOPLE);
  res.json(projects);
}

export async function getProject(req, res) {
  const project = await findProjectOrFail(req.params.id, req.user);
  res.json(await project.populate(PEOPLE));
}

export async function createProject(req, res) {
  const project = await Project.create({ ...req.body, owner: req.user._id });
  res.status(201).json(await project.populate(PEOPLE));
}

export async function updateProject(req, res) {
  const project = await findProjectOrFail(req.params.id, req.user);
  project.set(req.body);
  await project.save();
  res.json(await project.populate(PEOPLE));
}

/** Archiving keeps the project and its bugs, and only stops new bugs from being added. */
export async function archiveProject(req, res) {
  const project = await findProjectOrFail(req.params.id, req.user);
  project.status = 'archived';
  await project.save();
  res.json(await project.populate(PEOPLE));
}

export async function addMember(req, res) {
  const project = await findProjectOrFail(req.params.id, req.user);
  const { userId } = req.body;
  if (!(await User.exists({ _id: userId, isActive: true }))) {
    throw new HttpError(400, 'Some fields are invalid', { userId: 'Choose an active user' });
  }

  project.members.addToSet(userId);
  await project.save();
  res.json(await project.populate(PEOPLE));
}

export async function removeMember(req, res) {
  const { id, userId } = req.params;
  const project = await findProjectOrFail(id, req.user);

  // Members lose access to the project's bugs, so unfinished work would be stuck with them.
  const unfinishedCount = await Bug.countDocuments({
    project: id,
    assignee: userId,
    status: { $nin: FINISHED_STATUSES },
  });
  if (unfinishedCount > 0) {
    throw new HttpError(409, `Reassign this person's unfinished bugs first (${unfinishedCount})`);
  }

  project.members.pull(userId);
  await project.save();
  res.json(await project.populate(PEOPLE));
}
