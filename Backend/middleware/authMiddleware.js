// Every protected route passes through this middleware.
function requireAuth(req, res, next) {
  if (req.session && req.session.hr && req.session.hr.id) {
    return next()
  }
  return res.status(401).json({ message: 'Authentication required. Please log in.' })
}

module.exports = { requireAuth }
