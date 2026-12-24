import { Bug, PRIORITIES } from '../models/Bug.js';
import { findBugOrFail } from '../utils/findBugOrFail.js';
import { parseBugQuery } from '../utils/parseBugQuery.js';

const EDITABLE_FIELDS = [
  'title',
  'description',
  'stepsToReproduce',
  'status',
  'priority',
  'reporter',
  'assignee',
];

/** Stops clients from setting fields such as resolvedAt or comments directly. */
function pickEditableFields(body = {}) {
  return Object.fromEntries(
    EDITABLE_FIELDS.filter((field) => field in body).map((field) => [field, body[field]]),
  );
}

export async function listBugs(req, res) {
  const { filter, sort, page, limit } = parseBugQuery(req.query);

  const [bugs, total] = await Promise.all([
    Bug.aggregate([
      { $match: filter },
      // Priorities are stored as words, which would otherwise sort alphabetically.
      { $addFields: { priorityRank: { $indexOfArray: [PRIORITIES, '$priority'] } } },
      { $sort: sort },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { priorityRank: 0, comments: 0, __v: 0 } },
    ]),
    Bug.countDocuments(filter),
  ]);

  res.json({ bugs, total, page, limit, totalPages: Math.ceil(total / limit) });
}

export async function getBug(req, res) {
  res.json(await findBugOrFail(req.params.id));
}

export async function createBug(req, res) {
  const bug = await Bug.create(pickEditableFields(req.body));
  res.status(201).json(bug);
}

export async function updateBug(req, res) {
  const bug = await findBugOrFail(req.params.id);
  bug.set(pickEditableFields(req.body));
  res.json(await bug.save());
}

export async function updateBugStatus(req, res) {
  const bug = await findBugOrFail(req.params.id);
  bug.status = req.body?.status;
  res.json(await bug.save());
}

export async function deleteBug(req, res) {
  const bug = await findBugOrFail(req.params.id);
  await bug.deleteOne();
  res.status(204).end();
}
