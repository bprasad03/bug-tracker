import { Bug, PRIORITIES } from '../models/Bug.js';
import { canChangeStatus, visibleBugs } from '../utils/bugAccess.js';
import { findBugOrFail } from '../utils/findBugOrFail.js';
import { HttpError } from '../utils/HttpError.js';
import { parseBugQuery } from '../utils/parseBugQuery.js';
import { canAddBugsTo } from '../utils/projectAccess.js';
import { withReferences } from '../utils/withReferences.js';

const REPORT_FIELDS = ['title', 'description', 'stepsToReproduce', 'priority'];
const ADMIN_FIELDS = [...REPORT_FIELDS, 'status', 'assignee'];

/** Stops clients from setting fields such as resolvedAt or reporter directly. */
function pickFields(body = {}, fields) {
  return Object.fromEntries(
    fields.filter((field) => field in body).map((field) => [field, body[field]]),
  );
}

/** Bugs saved before accounts existed hold a typed name, which cannot be looked up as a user. */
const userIdOrNull = (path) => ({
  $convert: { input: path, to: 'objectId', onError: null, onNull: null },
});

export async function listBugs(req, res) {
  const { filter: searchFilter, sort, page, limit } = parseBugQuery(req.query, req.user);
  // The visibility filter stays, so assignedToMe and the other filters can only narrow it.
  const filter = { $and: [await visibleBugs(req.user), searchFilter] };

  const [bugs, total] = await Promise.all([
    Bug.aggregate([
      { $match: filter },
      // Priorities are stored as words, which would otherwise sort alphabetically.
      { $addFields: { priorityRank: { $indexOfArray: [PRIORITIES, '$priority'] } } },
      { $sort: sort },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      {
        $addFields: { reporter: userIdOrNull('$reporter'), assignee: userIdOrNull('$assignee') },
      },
      { $project: { priorityRank: 0, comments: 0, __v: 0 } },
    ]),
    Bug.countDocuments(filter),
  ]);
  await Bug.populate(bugs, [
    { path: 'project', select: 'name key' },
    { path: 'reporter', select: 'name' },
    { path: 'assignee', select: 'name' },
  ]);

  res.json({ bugs, total, page, limit, totalPages: Math.ceil(total / limit) });
}

/** Adds a field error, so it is reported together with any other invalid fields. */
async function checkProject(bug, user) {
  if (bug.project && !(await canAddBugsTo(bug.project, user))) {
    bug.invalidate('project', 'Choose an active project that you belong to');
  }
}

export async function getBug(req, res) {
  const bug = await findBugOrFail(req.params.id, req.user);
  res.json(await withReferences(bug));
}

export async function createBug(req, res) {
  const fields = req.user.role === 'admin' ? ADMIN_FIELDS : REPORT_FIELDS;
  const bug = new Bug({
    ...pickFields(req.body, ['project', ...fields]),
    reporter: req.user._id,
  });
  await checkProject(bug, req.user);
  await bug.save();
  res.status(201).json(await withReferences(bug));
}

export async function updateBug(req, res) {
  const bug = await findBugOrFail(req.params.id, req.user);
  if (bug.project) {
    bug.set(pickFields(req.body, ADMIN_FIELDS));
  } else {
    // A bug can be given a project once. Moving it later would break its issue key.
    bug.set(pickFields(req.body, ['project', ...ADMIN_FIELDS]));
    await checkProject(bug, req.user);
  }
  await bug.save();
  res.json(await withReferences(bug));
}

export async function updateBugStatus(req, res) {
  const bug = await findBugOrFail(req.params.id, req.user);
  if (!canChangeStatus(req.user, bug)) {
    throw new HttpError(403, 'Only the assigned developer or an admin can change the status');
  }
  bug.status = req.body?.status;
  await bug.save();
  res.json(await withReferences(bug));
}

export async function deleteBug(req, res) {
  const bug = await findBugOrFail(req.params.id, req.user);
  await bug.deleteOne();
  res.status(204).end();
}
