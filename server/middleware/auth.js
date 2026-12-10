import jwt from 'jsonwebtoken';
import db from '../db.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'surplus-food-dev-secret';

/**
 * Verifies the Bearer JWT and attaches the matching user record to req.user.
 */
export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required. Provide a Bearer token.',
    });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({
      error: 'Authentication token is missing.',
    });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db
      .prepare('SELECT id, name, email, role, phone, area FROM users WHERE id = ?')
      .get(payload.id);

    if (!user) {
      return res.status(401).json({
        error: 'Account associated with this token no longer exists.',
      });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired authentication token.',
    });
  }
}

/**
 * Restricts route access to users whose role matches one of allowedRoles.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Requires ${allowedRoles.join(' or ')} role.`,
      });
    }

    return next();
  };
}
