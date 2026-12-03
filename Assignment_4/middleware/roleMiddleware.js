function requireRole(role) {
  return function (req, res, next) {
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'Forbidden. ' + role + ' role required.' });
    }
    next();
  };
}

module.exports = requireRole;
