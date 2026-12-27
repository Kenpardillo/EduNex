
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { OAuth2Client } = require('google-auth-library');
const { authenticate } = require('../middleware/authMiddleware');
const {
  getPrimaryRole,
  getRolesForExistingUser,
} = require('../config/roleAssignments');

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

// ================= TOKEN =================
function createToken(user) {
  return jwt.sign(
    {
      userId: user.user_id,
      id: user.user_id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// ================= FORMAT USER =================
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
    const normalizedName = String(fullName).trim();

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

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO users
       (full_name, email, password_hash, role)
       VALUES (?, ?, ?, ?)`,
      [normalizedName, normalizedEmail, passwordHash, selectedRole]
    );

    const user = {
      user_id: result.insertId,
      full_name: normalizedName,
      email: normalizedEmail,
      role: selectedRole,
    };

    const token = createToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: formatUser(user),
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

    if (!user.password_hash) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google Login. Please continue with Google.',
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password.',
      });
    }

    const roles = getRolesForExistingUser(
      user.email,
      user.role || 'customer'
    );

    user.role = getPrimaryRole(roles) || user.role || 'customer';

    const token = createToken(user);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Login failed.',
    });
  }
});

// ================= CHANGE PASSWORD =================
router.patch('/password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current and new passwords are required.',
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Your new password must be at least 6 characters.',
      });
    }

    const [rows] = await pool.query(
      'SELECT password_hash FROM users WHERE user_id = ? LIMIT 1',
      [req.user.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Account not found.',
      });
    }

    if (!rows[0].password_hash) {
      return res.status(400).json({
        success: false,
        message: 'This account does not have a password set. Use Google sign-in.',
      });
    }

    const matches = await bcrypt.compare(
      currentPassword,
      rows[0].password_hash
    );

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

    return res.json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    console.error('Password update error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update password.',
    });
  }
});

// ================= GOOGLE LOGIN =================
router.post('/google', async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Missing Google authorization code.',
      });
    }

    const { tokens } = await googleClient.getToken({
      code,
      redirect_uri: 'postmessage',
    });

    if (!tokens.id_token) {
      return res.status(401).json({
        success: false,
        message: 'Google did not return a valid ID token.',
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const profile = ticket.getPayload();

    if (!profile || !profile.email || !profile.email_verified) {
      return res.status(401).json({
        success: false,
        message: 'Your Google email could not be verified.',
      });
    }

    const normalizedEmail = profile.email.trim().toLowerCase();

    const [rows] = await pool.query(
      'SELECT * FROM users WHERE email = ? LIMIT 1',
      [normalizedEmail]
    );

    let user = rows[0];

    if (!user) {
      const randomPassword = await bcrypt.hash(
        require('crypto').randomBytes(32).toString('hex'),
        10
      );

      const [result] = await pool.query(
        `INSERT INTO users
         (full_name, email, password_hash, role)
         VALUES (?, ?, ?, ?)`,
        [
          profile.name || 'Google User',
          normalizedEmail,
          randomPassword,
          'customer',
        ]
      );

      user = {
        user_id: result.insertId,
        full_name: profile.name || 'Google User',
        email: normalizedEmail,
        role: 'customer',
      };
    } else {
      const roles = getRolesForExistingUser(
        user.email,
        user.role || 'customer'
      );

      user.role = getPrimaryRole(roles) || user.role || 'customer';
    }

    const token = createToken(user);

    return res.json({
      success: true,
      message: 'Google login successful.',
      token,
      user: {
        ...formatUser(user),
        avatar: profile.picture || null,
      },
    });
  } catch (error) {
    console.error('Google authentication error:', error);

    return res.status(401).json({
      success: false,
      message: 'Google authentication failed.',
    });
  }
});

module.exports = router;
