exports.requireRole = (roles = []) => (req, res, next) => {
  const list = Array.isArray(roles) ? roles : [roles];
  if (!req.user || !list.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden: insufficient role' });
  }
  next();
};
