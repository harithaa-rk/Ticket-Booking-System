import ApiError from '../utils/ApiError.js';

/**
 * Wraps a pure validator function into Express middleware.
 * Expects validator(req) to return { errors, validated }.
 */
export default function validateRequest(validator) {
  return (req, _res, next) => {
    const { errors, validated } = validator(req);
    if (errors.length > 0) {
      return next(new ApiError(400, 'Validation failed', errors));
    }
    req.validated = validated;
    return next();
  };
}
