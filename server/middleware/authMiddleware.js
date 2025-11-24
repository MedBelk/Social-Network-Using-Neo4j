function authMiddleware(req, res, next) {
  console.log('AuthMiddleware: Session ID:', req.sessionID);
  console.log('AuthMiddleware: User ID:', req.session ? req.session.userId : 'No session');
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

module.exports = authMiddleware;
