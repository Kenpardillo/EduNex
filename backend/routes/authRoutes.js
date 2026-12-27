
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
  process.env.GOOGLE_CLIENT_SECRET
);

function createToken(user) {
  return jwt.sign(
    {
      userId: user.user_id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function formatUser(user) {
  return {
    id: user.user_id,
    user_id: user.user_id,
    name: user.full_name,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
  };
}

// ================= REGISTER =================
router.post('/register', async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      role,
      adminCode,
    } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email, and password are required.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    const selectedRole = role || 'customer';
    const allowedRoles = ['customer', 'seller', 'admin'];

    if (!allowedRoles.includes(selectedRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account role.',
      });
    }

    // Admin accounts require a private invitation code.
    if (selectedRole === 'admin') {
      if (!process.env.ADMIN_INVITE_CODE) {
        return res.status(503).json({
          success: false,
          message: 'Admin registration is not configured.',
        });
      }

      if (adminCode !== process.env.ADMIN_INVITE_CODE) {
        return res.status(403).json({
          success: false,
          message: 'Incorrect admin invitation code.',
        });
      }
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const [existing] = await pool.query(
      'SELECT user_id FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'customer']
    );

    const token = jwt.sign(
      { id: result.insertId, email, role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      success: true,
      token,
      user: { id: result.insertId, name, email, role: 'customer' },
    });
  } catch (error) {
    console.error('Register error:', error);

    return res.status(500).json({
      success: false,
      message: 'Registration failed.',
    });
  }
});

// ================= LOGIN =================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password.',
      });
    }

    const user = rows[0];
    const roles = getRolesForExistingUser(user.email, user.role || 'customer');
    const role = getPrimaryRole(roles);

    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google Login. Please click "Continue with Gmail".',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user.user_id, email: user.email, role: user.role || 'customer' },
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
        role: user.role || 'customer',
      },
    });
  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Login failed.',
    });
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
    return res.status(400).json({
      success: false,
      message: 'Missing Google code.',
    });
  }

  let googleProfile;
  try {
    const { tokens } = await googleClient.getToken({
      code,
      redirect_uri: 'postmessage',
    });

    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const { email, name, picture } = ticket.getPayload();

    if (!email) {
      return res.status(400).json({ success: false, message: 'Google account has no email.' });
    }

  try {
    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    let user = rows[0];
    let roles;
    let role;

    if (!user) {
      const randomPassword = await bcrypt.hash(Math.random().toString(36).slice(-12), 10);

      const [result] = await pool.query(
        'INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
        [name || 'Google User', email, randomPassword, 'customer']
      );

      user = {
        user_id: result.insertId,
        full_name: name || 'Google User',
        email,
        role: 'customer',
      };
    }

    const token = jwt.sign(
      { id: user.user_id, email: user.email, role: user.role || 'customer' },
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
        role: user.role || 'customer',
        avatar: picture || null,
      },
    });
  } catch (err) {
    console.error('Google auth error:', err);
    return res.status(401).json({ success: false, message: 'Google authentication failed.' });
  }
});

module.exports = router;
