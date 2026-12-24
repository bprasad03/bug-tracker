import { HttpError } from '../utils/HttpError.js';

/** Used with router.param, so it runs for every route with an ID in its path. */
export function validateObjectId(req, res, next, value, name) {
  // mongoose.isValidObjectId also accepts any 12-character string.
  if (!/^[0-9a-f]{24}$/i.test(value)) {
    throw new HttpError(400, 'Invalid ID', { [name]: 'Must be a 24-character hex ID' });
  }
  next();
}
