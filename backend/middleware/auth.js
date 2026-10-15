const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isObjectId(value) {
  return typeof value === 'string'
    && mongoose.Types.ObjectId.isValid(value)
    && new mongoose.Types.ObjectId(value).toString() === value;
}

function publicUser(user) {
  const profile = user.profile ? { ...(user.profile.toObject ? user.profile.toObject() : user.profile) } : {};
  if (profile.byokApiKey) {
    profile.hasCustomApiKey = true;
    profile.byokApiKey = '••••••••';
  } else {
    profile.hasCustomApiKey = false;
  }
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    authProvider: user.authProvider || 'local',
    googleId: user.googleId || '',
    avatar: user.avatar || '',
    profile,
  };
}

function createToken(user) {
  const secret = process.env.JWT_SECRET || 'fallback-secret-at-least-32-chars-long';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    { sub: user._id.toString(), tokenVersion: user.tokenVersion },
    secret,
    { expiresIn },
  );
}

async function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return sendError(res, 401, 'UNAUTHORIZED', 'Authentication token required.');

  const secret = process.env.JWT_SECRET || 'fallback-secret-at-least-32-chars-long';
  let payload;
  try {
    payload = jwt.verify(token, secret);
  } catch {
    return sendError(res, 401, 'INVALID_TOKEN', 'Session expired or invalid.');
  }

  try {
    const user = await User.findById(payload.sub).select('+profile.byokApiKey');
    if (!user || payload.tokenVersion !== user.tokenVersion) {
      return sendError(res, 401, 'INVALID_TOKEN', 'Session expired or invalid.');
    }
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  requireAuth,
  createToken,
  publicUser,
  sendError,
  cleanText,
  isObjectId,
};
