import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '') ||
                req.headers['x-api-key'];
  if (!token) {
    return res.status(401).json({ success: false, error: 'Authentication required' });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'change-this-secret');
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
}

export function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ success: false, error: 'Admin token required' });
  }
  try {
    const payload = jwt.verify(token, process.env.ADMIN_SECRET || 'admin-change-this');
    if (payload.role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Admin access required' });
    }
    req.admin = payload;
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid admin token' });
  }
}
