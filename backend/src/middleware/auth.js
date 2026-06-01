const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const token = req.cookies?.adminToken;
  if (!token) return res.redirect('/admin/login');

  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.clearCookie('adminToken');
    res.redirect('/admin/login');
  }
}

module.exports = { requireAuth };
