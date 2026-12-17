const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { OAuth2Client } = require('google-auth-library');
const { authenticate } = require('../middleware/authMiddleware');
const {
  getPrimaryRole,
  getRolesForEmail,
  getRolesForExistingUser,
} = require('../config/roleAssignments');

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
);

// ================= REGISTER =================
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  try {
    const [existing] = await pool.query(
      'SELECT user_id FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const role = 'customer';
    const roles = [role];

    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    const token = jwt.sign(
      { id: result.insertId, email, role, roles },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      token,
      user: { id: result.insertId, name, email, role, roles },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Registration failed.' });
  }
});

// ================= LOGIN =================
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];
    const roles = getRolesForExistingUser(user.email, user.role || 'customer');
    const role = getPrimaryRole(roles);

    if (!user.password_hash) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google Login. Please click "Continue with Gmail".',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.user_id, email: user.email, role, roles },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: user.user_id,
        name: user.full_name,
        email: user.email,
        role,
        roles,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Login failed.' });
  }
});

router.patch('/password', authenticate, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Current and new passwords are required.',
    });
  }
  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Your new password must be at least 6 characters.',
    });
  }

  try {
    const [rows] = await pool.query(
      'SELECT password_hash FROM users WHERE user_id = ? LIMIT 1',
      [req.user.userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    if (!rows[0].password_hash) {
      return res.status(400).json({
        success: false,
        message: 'This account does not have a password set. Use Google sign-in.',
      });
    }

    const matches = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!matches) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await pool.query(
      'UPDATE users SET password_hash = ? WHERE user_id = ?',
      [passwordHash, req.user.userId]
    );

    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Password update failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update password.',
    });
  }
});

// ================= GOOGLE LOGIN =================
router.post('/google', async (req, res) => {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ success: false, message: 'Missing Google code.' });
  }

  let googleProfile;
  try {
    const { tokens } = await googleClient.getToken({
      code,
      redirect_uri: 'postmessage',
    });

    if (!tokens.id_token) {
      throw new Error('Google token response did not include an ID token.');
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    googleProfile = ticket.getPayload();
  } catch (err) {
    console.error('Google token verification failed:', err.message);
    return res.status(401).json({
      success: false,
      message: 'Google authorization failed. Please try again.',
    });
  }

  if (!googleProfile?.email) {
    return res.status(400).json({ success: false, message: 'Google account has no email.' });
  }
  const { email, name, picture } = googleProfile;

  try {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    let user = rows[0];
    let roles;
    let role;

    if (!user) {
      const randomPassword = await bcrypt.hash(Math.random().toString(36).slice(-12), 10);
      roles = getRolesForEmail(email, 'customer');
      role = getPrimaryRole(roles);

      const [result] = await pool.query(
        'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [name || 'Google User', email, randomPassword, role]
      );

      user = {
        user_id: result.insertId,
        full_name: name || 'Google User',
        email,
        role,
      };
    } else {
      roles = getRolesForEmail(user.email, user.role || 'customer');
      role = getPrimaryRole(roles);
      if (user.role !== role) {
        await pool.query('UPDATE users SET role = ? WHERE user_id = ?', [role, user.user_id]);
      }
    }

    const token = jwt.sign(
      { id: user.user_id, email: user.email, role, roles },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      success: true,
      token,
      user: {
        id: user.user_id,
        name: user.full_name || name,
        email: user.email,
        role,
        roles,
        avatar: picture || null,
      },
    });
  } catch (err) {
    console.error('Google account sign-in failed:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Google authorization succeeded, but account sign-in could not be completed.',
    });
  }
});

module.exports = router;