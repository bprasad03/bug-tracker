import { Bug, PRIORITIES, STATUSES } from '../models/Bug.js';
import { visibleBugs } from '../utils/bugAccess.js';

const NEWEST_COUNT = 5;

/** Counts bugs per value, including zero for values no bug has. */
async function countBy(field, values, filter) {
  const groups = await Bug.aggregate([
    { $match: filter },
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  ]);
  const counts = new Map(groups.map((group) => [group._id, group.count]));
  return Object.fromEntries(values.map((value) => [value, counts.get(value) ?? 0]));
}

export async function getStats(req, res) {
  const filter = await visibleBugs(req.user);
  const [total, byStatus, byPriority, newest] = await Promise.all([
    Bug.countDocuments(filter),
    countBy('status', STATUSES, filter),
    countBy('priority', PRIORITIES, filter),
    Bug.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .limit(NEWEST_COUNT)
      .select('issueKey title status priority reporter createdAt')
      .populate('reporter', 'name'),
  ]);

  res.json({ total, byStatus, byPriority, newest });
}
