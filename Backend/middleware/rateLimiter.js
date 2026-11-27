// Simple per-IP rate limiter for the login route (no extra package needed).
// 10 attempts per 15 minutes. Failed and successful attempts both count.
const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 10
const attempts = new Map()

function loginRateLimit(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || 'unknown'
  const now = Date.now()
  let entry = attempts.get(key)

  if (!entry || now - entry.startedAt > WINDOW_MS) {
    entry = { startedAt: now, count: 0 }
    attempts.set(key, entry)
  }

  // Occasional cleanup so the map does not grow forever.
  if (attempts.size > 1000) {
    for (const [ip, data] of attempts) {
      if (now - data.startedAt > WINDOW_MS) attempts.delete(ip)
    }
  }

  entry.count += 1

  if (entry.count > MAX_ATTEMPTS) {
    const secondsLeft = Math.ceil((WINDOW_MS - (now - entry.startedAt)) / 1000)
    res.set('Retry-After', String(secondsLeft))
    return res.status(429).json({
      message: 'Too many login attempts. Please try again in 15 minutes.',
    })
  }

  return next()
}

module.exports = { loginRateLimit }
