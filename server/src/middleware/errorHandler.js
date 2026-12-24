import mongoose from 'mongoose';
import { HttpError } from '../utils/HttpError.js';

export function notFound(req, res) {
  throw new HttpError(404, 'Route not found');
}

function toFieldErrors(validationError) {
  return Object.fromEntries(
    Object.entries(validationError.errors).map(([path, error]) => [
      // "comments.0.text" becomes "text", the name the client sent.
      path.split('.').pop(),
      error.name === 'CastError' ? 'Invalid value' : error.message,
    ]),
  );
}

// Express recognises error handlers by their four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ message: 'Some fields are invalid', errors: toFieldErrors(error) });
  }

  // Also covers Express's own client errors, such as malformed JSON.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message, errors: error.errors ?? {} });
  }

  console.error(error);
  return res.status(500).json({ message: 'Internal server error', errors: {} });
}
