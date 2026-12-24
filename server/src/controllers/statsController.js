import { Bug, PRIORITIES, STATUSES } from '../models/Bug.js';

const NEWEST_COUNT = 5;

/** Counts bugs per value, including zero for values no bug has. */
async function countBy(field, values) {
  const groups = await Bug.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);
  const counts = new Map(groups.map((group) => [group._id, group.count]));
  return Object.fromEntries(values.map((value) => [value, counts.get(value) ?? 0]));
}

export async function getStats(req, res) {
  const [total, byStatus, byPriority, newest] = await Promise.all([
    Bug.countDocuments(),
    countBy('status', STATUSES),
    countBy('priority', PRIORITIES),
    Bug.find()
      .sort({ createdAt: -1, _id: -1 })
      .limit(NEWEST_COUNT)
      .select('title status priority reporter createdAt'),
  ]);

  res.json({ total, byStatus, byPriority, newest });
}
