import ApiError from '../utils/ApiError.js';

/**
 * Creates a configurable fixed-window rate limiter middleware for authentication routes.
 * Default configuration: 30 requests per 15-minute window per client IP.
 */
export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 30,
  message = 'Too many authentication attempts. Please try again later.',
} = {}) {
  const hits = new Map();

  function middleware(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const entry = hits.get(key);

    if (!entry || now >= entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfterSeconds));
      return next(new ApiError(429, message));
    }

    return next();
  }

  middleware.reset = () => {
    hits.clear();
  };

  return middleware;
}
