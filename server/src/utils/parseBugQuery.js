import { PRIORITIES, STATUSES } from '../models/Bug.js';
import { escapeRegex } from './escapeRegex.js';
import { HttpError } from './HttpError.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;
const MAX_PAGE = 1_000_000;

// _id is a tie-breaker, so equal values keep a stable order between pages.
const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  updated: { updatedAt: -1, _id: -1 },
  priority: { priorityRank: -1, createdAt: -1, _id: -1 },
};

/** Turns the query string of GET /api/bugs into a filter, sort and page. */
export function parseBugQuery(query) {
  const errors = {};

  function readChoice(name, choices) {
    const value = query[name];
    if (!value) return undefined;
    if (!choices.includes(value)) {
      errors[name] = `Must be one of: ${choices.join(', ')}`;
    }
    return value;
  }

  function readNumber(name, fallback, max) {
    const value = query[name];
    if (!value) return fallback;
    const number = /^\d+$/.test(value) ? Number(value) : 0;
    if (number < 1 || number > max) {
      errors[name] = `Must be a whole number from 1 to ${max}`;
    }
    return number;
  }

  function readSearch() {
    const value = query.q ?? '';
    // MongoDB rejects a regex that contains a null character.
    if (typeof value !== 'string' || value.includes('\0')) {
      errors.q = 'Must be a single text value';
      return '';
    }
    return value.trim();
  }

  const status = readChoice('status', STATUSES);
  const priority = readChoice('priority', PRIORITIES);
  const sort = readChoice('sort', Object.keys(SORTS)) ?? 'newest';
  const page = readNumber('page', 1, MAX_PAGE);
  const limit = readNumber('limit', DEFAULT_LIMIT, MAX_LIMIT);
  const search = readSearch();

  if (Object.keys(errors).length > 0) {
    throw new HttpError(400, 'Invalid query parameters', errors);
  }

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    const pattern = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  return { filter, sort: SORTS[sort], page, limit };
}
