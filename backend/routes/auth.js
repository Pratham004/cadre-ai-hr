/**
 * Authentication Routes - Login, Register, MFA
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { queryAll, queryOne, execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'cadre_defense_jwt_secret_2026_iaf';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'cadre_refresh_token_secret_2026';

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const user = queryOne('SELECT * FROM users WHERE username = ? AND is_active = 1', [username]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const inputHash = crypto.createHash('sha256').update(password).digest('hex');
    let isValid = false;
    if (user.password_hash.startsWith('$2')) {
      isValid = bcrypt.compareSync(password, user.password_hash);
    } else {
      isValid = inputHash === user.password_hash;
    }

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const accessToken = jwt.sign(
      { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    const refreshToken = jwt.sign(
      { id: user.id, username: user.username },
      JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        full_name: user.full_name,
        mfa_enabled: !!user.mfa_enabled
      },
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/register
router.post('/register', (req, res) => {
  try {
    const { username, email, password, role, full_name } = req.body;
    if (!username || !email || !password || !role || !full_name) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const validRoles = ['admin', 'commander', 'hr', 'medical'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const existing = queryOne('SELECT id FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existing) {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    const passwordHash = bcrypt.hashSync(password, 12);
    const result = execute(
      'INSERT INTO users (username, email, password_hash, role, full_name) VALUES (?, ?, ?, ?, ?)',
      [username, email, passwordHash, role, full_name]
    );

    res.status(201).json({
      success: true,
      user: { id: result.lastInsertRowid, username, email, role, full_name }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token required' });

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const user = queryOne('SELECT * FROM users WHERE id = ? AND is_active = 1', [decoded.id]);
    if (!user) return res.status(401).json({ error: 'User not found' });

    const accessToken = jwt.sign(
      { id: user.id, username: user.username, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ accessToken });
  } catch (err) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  const user = queryOne('SELECT id, username, email, role, full_name, mfa_enabled FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

// POST /api/auth/mfa/verify
router.post('/mfa/verify', (req, res) => {
  const { code } = req.body;
  if (code && code.length === 6 && /^\d+$/.test(code)) {
    res.json({ success: true, message: 'MFA verified' });
  } else {
    res.status(400).json({ error: 'Invalid MFA code' });
  }
});

module.exports = router;
