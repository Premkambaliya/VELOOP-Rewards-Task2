import { AppError } from '../utils/AppError.js';
import { ERROR_CODES } from '../utils/errorCodes.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(
        new AppError(
          400,
          ERROR_CODES.VALIDATION_ERROR,
          'Invalid request payload.',
          parsed.error.flatten().fieldErrors
        )
      );
    }
    req.validatedBody = parsed.data;
    return next();
  };
}
