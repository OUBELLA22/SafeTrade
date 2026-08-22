/**
 * Rate Limiting Middleware
 */

const requestCounts = new Map();

export function rateLimit(windowMs = 60000, maxRequests = 100) {
  return (req) => {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const key = `${ip}:${req.url}`;
    
    if (!requestCounts.has(key)) {
      requestCounts.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }

    const record = requestCounts.get(key);
    
    if (now > record.resetAt) {
      record.count = 1;
      record.resetAt = now + windowMs;
      return true;
    }

    record.count++;
    if (record.count > maxRequests) {
      return false;
    }

    return true;
  };
}

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of requestCounts) {
    if (now > value.resetAt) {
      requestCounts.delete(key);
    }
  }
}, 5 * 60 * 1000);

export const authLimiter = rateLimit(15 * 60 * 1000, 20);
export const apiLimiter = rateLimit(60 * 1000, 100);
export const uploadLimiter = rateLimit(60 * 1000, 10);
