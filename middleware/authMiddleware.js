const jwt = require('jsonwebtoken');
const jwtSecret = process.env.JWT_SECRET;

exports.authenticate = (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Unauthorized: No token' });

  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = {
      id: payload.id,
      role: payload.role,
      username: payload.username
    };
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};
