import { HttpError } from '../utils/HttpError.js';

/** Checks req.body against a Zod schema and drops any fields the schema does not list. */
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        errors[issue.path[0]] ??= issue.message;
      }
      throw new HttpError(400, 'Some fields are invalid', errors);
    }
    req.body = result.data;
    next();
  };
}
