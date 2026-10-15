const bcrypt = require('bcryptjs');
const User = require('../models/User');
const {
  createToken,
  publicUser,
  sendError,
  cleanText,
} = require('../middleware/auth');

// Register a new user
async function register(req, res) {
  const username = cleanText(req.body?.username).toLowerCase();
  const email = cleanText(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
    return sendError(res, 400, 'INVALID_USERNAME', 'Username must be 3-32 letters, numbers, dots, dashes, or underscores.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return sendError(res, 400, 'INVALID_EMAIL', 'Enter a valid email address.');
  }
  if (password.length < 8) {
    return sendError(res, 400, 'WEAK_PASSWORD', 'Password must be at least 8 characters long.');
  }

  try {
    const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existing = await User.findOne({
      $or: [{ email }, { username: new RegExp(`^${escapedUsername}$`, 'i') }],
    });
    if (existing) return sendError(res, 409, 'USER_EXISTS', 'An account with that username or email already exists.');

    const user = await User.create({
      username,
      email,
      passwordHash: await bcrypt.hash(password, 12),
      profile: {
        fullName: cleanText(req.body?.fullName) || '',
        targetRole: cleanText(req.body?.targetRole) || '',
      },
    });
    return res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return sendError(res, 409, 'USER_EXISTS', 'An account with that username or email already exists.');
    console.error('Registration error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not create your account.' } });
  }
}

// Local email/password login
async function login(req, res) {
  const email = cleanText(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) return sendError(res, 400, 'VALIDATION_FAILED', 'Email and password are required.');

  try {
    const user = await User.findOne({ email }).select('+passwordHash +profile.byokApiKey');
    if (!user) {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }
    if (!user.passwordHash && user.authProvider === 'google') {
      return sendError(res, 400, 'GOOGLE_AUTH_REQUIRED', 'This account was registered using Google Sign-In. Please click "Continue with Google" to access your account.');
    }
    if (!user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
      return sendError(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
    }
    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not sign in.' } });
  }
}

// Get authenticated user info
function getMe(req, res) {
  res.json({ user: publicUser(req.user) });
}

// Update user profile and AI preferences
async function updateProfile(req, res) {
  try {
    const updates = req.body || {};
    if (!req.user.profile) req.user.profile = {};

    if (typeof updates.fullName === 'string') req.user.profile.fullName = cleanText(updates.fullName);
    if (typeof updates.targetRole === 'string') req.user.profile.targetRole = cleanText(updates.targetRole);
    if (typeof updates.phone === 'string') req.user.profile.phone = cleanText(updates.phone);
    if (typeof updates.location === 'string') req.user.profile.location = cleanText(updates.location);
    if (typeof updates.website === 'string') req.user.profile.website = cleanText(updates.website);
    if (typeof updates.bio === 'string') req.user.profile.bio = cleanText(updates.bio);
    if (typeof updates.preferredProvider === 'string') req.user.profile.preferredProvider = cleanText(updates.preferredProvider);

    if (updates.clearApiKey === true) {
      req.user.profile.byokApiKey = '';
    } else if (typeof updates.byokApiKey === 'string') {
      const trimmed = updates.byokApiKey.trim();
      if (trimmed !== '' && !trimmed.startsWith('••')) {
        req.user.profile.byokApiKey = trimmed;
      }
    }

    if (updates.newPassword) {
      if (req.user.authProvider === 'google' && !req.user.passwordHash) {
        return sendError(res, 400, 'GOOGLE_MANAGED_ACCOUNT', 'This account is managed through Google Sign-In.');
      }
      if (!updates.currentPassword) {
        return sendError(res, 400, 'MISSING_CURRENT_PASSWORD', 'Please enter your current password to set a new password.');
      }
      const userWithPw = await User.findById(req.user._id).select('+passwordHash');
      if (!userWithPw || !userWithPw.passwordHash) {
        return sendError(res, 400, 'NO_PASSWORD_SET', 'No existing password found for this account.');
      }
      const isMatch = await bcrypt.compare(updates.currentPassword, userWithPw.passwordHash);
      if (!isMatch) {
        return sendError(res, 400, 'INCORRECT_CURRENT_PASSWORD', 'Current password is incorrect.');
      }
      if (updates.newPassword.length < 8) {
        return sendError(res, 400, 'PASSWORD_TOO_SHORT', 'New password must be at least 8 characters long.');
      }
      req.user.passwordHash = await bcrypt.hash(updates.newPassword, 12);
    }

    await req.user.save();
    return res.json({ user: publicUser(req.user), message: 'Profile updated successfully.' });
  } catch (error) {
    console.error('Profile update error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not update profile.' } });
  }
}

// Invalidate token / Logout
async function logout(req, res) {
  try {
    req.user.tokenVersion += 1;
    await req.user.save();
    return res.json({ success: true });
  } catch (error) {
    console.error('Logout error:', error.message);
    return res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Could not sign out.' } });
  }
}

// Google OAuth Discovery Config
function getGoogleConfig(_req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const enabled = Boolean(clientId && clientId !== 'your-google-client-id.apps.googleusercontent.com');
  return res.json({
    clientId: enabled ? clientId : '',
    enabled,
    mode: enabled ? 'production' : 'sandbox',
  });
}

// Google Identity Services (GIS) / Credential Token Verification & Sandbox
async function googleAuth(req, res) {
  const { credential, mockUser } = req.body || {};

  try {
    let googleUser = null;

    if (credential) {
      const tokenInfoUrl = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`;
      const googleRes = await fetch(tokenInfoUrl);

      if (!googleRes.ok) {
        const errorText = await googleRes.text().catch(() => '');
        return sendError(res, 401, 'INVALID_GOOGLE_TOKEN', `Google authentication failed: token is invalid or expired. Details: ${errorText}`);
      }

      const payload = await googleRes.json();
      const configuredClientId = process.env.GOOGLE_CLIENT_ID;

      if (
        configuredClientId &&
        configuredClientId !== 'your-google-client-id.apps.googleusercontent.com' &&
        payload.aud !== configuredClientId
      ) {
        return sendError(res, 401, 'AUDIENCE_MISMATCH', 'Google token audience does not match configured GOOGLE_CLIENT_ID.');
      }

      if (payload.email_verified !== 'true' && payload.email_verified !== true) {
        return sendError(res, 401, 'UNVERIFIED_EMAIL', 'Your Google email address is not verified. Please verify your email with Google first.');
      }

      googleUser = {
        sub: payload.sub,
        email: (payload.email || '').toLowerCase().trim(),
        name: payload.name || payload.given_name || payload.email.split('@')[0],
        avatar: payload.picture || '',
      };
    } else if (
      mockUser &&
      (process.env.NODE_ENV !== 'production' ||
        !process.env.GOOGLE_CLIENT_ID ||
        process.env.GOOGLE_CLIENT_ID === 'your-google-client-id.apps.googleusercontent.com')
    ) {
      googleUser = {
        sub: mockUser.googleId || `g_mock_${Date.now()}`,
        email: (mockUser.email || 'alex.rivers@gmail.com').toLowerCase().trim(),
        name: mockUser.name || 'Alex Rivers',
        avatar:
          mockUser.avatar ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
      };
    } else {
      return sendError(res, 400, 'MISSING_CREDENTIAL', 'Google credential token or simulated user object is required.');
    }

    if (!googleUser.email) {
      return sendError(res, 400, 'INVALID_PAYLOAD', 'Google account did not provide an email address.');
    }

    let user = await User.findOne({
      $or: [{ googleId: googleUser.sub }, { email: googleUser.email }],
    });

    if (!user) {
      const baseCandidate =
        googleUser.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'user';
      let usernameCandidate = baseCandidate;
      let counter = 1;
      while (await User.findOne({ username: usernameCandidate })) {
        usernameCandidate = `${baseCandidate}${counter++}`;
      }

      user = await User.create({
        username: usernameCandidate,
        email: googleUser.email,
        passwordHash: '',
        authProvider: 'google',
        googleId: googleUser.sub,
        avatar: googleUser.avatar,
        profile: {
          fullName: googleUser.name || '',
          targetRole: '',
        },
      });
    } else {
      let modified = false;
      if (!user.googleId && googleUser.sub) {
        user.googleId = googleUser.sub;
        modified = true;
      }
      if (!user.avatar && googleUser.avatar) {
        user.avatar = googleUser.avatar;
        modified = true;
      }
      if (user.authProvider !== 'google' && !user.passwordHash) {
        user.authProvider = 'google';
        modified = true;
      }
      if (googleUser.name && !user.profile?.fullName) {
        if (!user.profile) user.profile = {};
        user.profile.fullName = googleUser.name;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    }

    return res.json({ token: createToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Google Authentication Error:', error);
    return sendError(res, 500, 'GOOGLE_AUTH_ERROR', error.message || 'Google authentication failed.');
  }
}

// Full Redirect OAuth 2.0 URL Generator
function getGoogleUrl(req, res) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const port = process.env.PORT || 5000;
  if (!clientId || clientId === 'your-google-client-id.apps.googleusercontent.com') {
    return sendError(res, 400, 'GOOGLE_NOT_CONFIGURED', 'Google OAuth client ID is not configured.');
  }
  const redirectUri =
    req.query.redirect_uri ||
    `${process.env.BACKEND_URL || `http://localhost:${port}`}/api/v1/auth/google/callback`;
  const state = req.query.state || 'resume_pilot_auth';
  const scope = encodeURIComponent('openid email profile');
  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
    clientId,
  )}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${scope}&access_type=offline&prompt=consent&state=${encodeURIComponent(
    state,
  )}`;
  return res.json({ url: googleAuthUrl });
}

// Full Redirect OAuth 2.0 Callback Handler
async function googleCallback(req, res) {
  const { code, error } = req.query;
  const frontendHost = process.env.FRONTEND_URL || 'http://localhost:5173';
  const port = process.env.PORT || 5000;

  if (error) {
    return res.redirect(`${frontendHost}/?error=${encodeURIComponent('Google login was cancelled or denied.')}`);
  }
  if (!code) {
    return res.redirect(`${frontendHost}/?error=${encodeURIComponent('Google authorization code was missing.')}`);
  }

  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = `${process.env.BACKEND_URL || `http://localhost:${port}`}/api/v1/auth/google/callback`;

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const errBody = await tokenResponse.text();
      console.error('Failed to exchange Google OAuth code:', errBody);
      return res.redirect(
        `${frontendHost}/?error=${encodeURIComponent('Failed to exchange Google authorization code with Google.')}`,
      );
    }

    const tokenData = await tokenResponse.json();
    const idToken = tokenData.id_token;

    const tokenInfoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
    if (!tokenInfoRes.ok) {
      return res.redirect(`${frontendHost}/?error=${encodeURIComponent('Invalid token received from Google.')}`);
    }

    const payload = await tokenInfoRes.json();
    const googleUser = {
      sub: payload.sub,
      email: (payload.email || '').toLowerCase().trim(),
      name: payload.name || payload.given_name || payload.email.split('@')[0],
      avatar: payload.picture || '',
    };

    let user = await User.findOne({
      $or: [{ googleId: googleUser.sub }, { email: googleUser.email }],
    });

    if (!user) {
      const baseCandidate =
        googleUser.email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'user';
      let usernameCandidate = baseCandidate;
      let counter = 1;
      while (await User.findOne({ username: usernameCandidate })) {
        usernameCandidate = `${baseCandidate}${counter++}`;
      }

      user = await User.create({
        username: usernameCandidate,
        email: googleUser.email,
        passwordHash: '',
        authProvider: 'google',
        googleId: googleUser.sub,
        avatar: googleUser.avatar,
        profile: {
          fullName: googleUser.name || '',
          targetRole: '',
        },
      });
    } else {
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleUser.sub;
        modified = true;
      }
      if (!user.avatar && googleUser.avatar) {
        user.avatar = googleUser.avatar;
        modified = true;
      }
      if (googleUser.name && !user.profile?.fullName) {
        if (!user.profile) user.profile = {};
        user.profile.fullName = googleUser.name;
        modified = true;
      }
      if (modified) await user.save();
    }

    const sessionToken = createToken(user);
    return res.redirect(`${frontendHost}/?token=${encodeURIComponent(sessionToken)}`);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    return res.redirect(
      `${frontendHost}/?error=${encodeURIComponent(err.message || 'Google authentication encountered an error.')}`,
    );
  }
}

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  getGoogleConfig,
  googleAuth,
  getGoogleUrl,
  googleCallback,
};
