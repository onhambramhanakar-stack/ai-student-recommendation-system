const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { signToken, authenticateToken } = require('../middleware/auth');
const { getOrCreateProfile } = require('../services/recommendationService');

const router = express.Router();

/**
 * POST /api/auth/register
 * Registers a new student account and initializes their career profile.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { full_name, email, password, department, year_of_study } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({
        error: 'Full name, email, and password are required.',
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const dept = String(department || 'Computer Engineering').trim();
    const year = String(year_of_study || 'Final Year (BE/B.Tech)').trim();

    const [result] = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, department, year_of_study)
       VALUES (?, ?, ?, 'student', ?, ?)`,
      [String(full_name).trim(), cleanEmail, passwordHash, dept, year]
    );

    const userId = result.insertId;

    await pool.query(
      `INSERT INTO student_profiles
        (user_id, degree, branch, cgpa, technical_skills, areas_of_interest, soft_skills, preferred_subjects, achievements, career_goals)
       VALUES (?, 'B.E. / B.Tech', ?, 7.50, '["Python", "SQL", "Git"]', '["AI & Machine Learning", "Full-Stack Web"]', '["Problem Solving", "Communication"]', '["Data Structures", "DBMS"]', '', '')`,
      [userId, dept]
    );

    const user = {
      id: userId,
      full_name: String(full_name).trim(),
      email: cleanEmail,
      role: 'student',
      department: dept,
      year_of_study: year,
    };

    const token = signToken(user);
    return res.status(201).json({
      message: 'Student registration successful.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/login
 * Authenticates student or admin credentials and issues a JWT.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const [rows] = await pool.query(
      `SELECT id, full_name, email, password_hash, role, department, year_of_study, created_at
       FROM users
       WHERE email = ?`,
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const record = rows[0];
    const isValid = await bcrypt.compare(String(password), record.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = {
      id: record.id,
      full_name: record.full_name,
      email: record.email,
      role: record.role,
      department: record.department,
      year_of_study: record.year_of_study,
    };

    const token = signToken(user);
    return res.json({
      message: 'Signed in successfully.',
      token,
      user,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/auth/me
 * Returns currently authenticated user details.
 */
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, full_name, email, role, department, year_of_study, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    const user = rows[0];
    let profile = null;
    if (user.role === 'student') {
      profile = await getOrCreateProfile(user.id);
    }

    return res.json({ user, profile });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
