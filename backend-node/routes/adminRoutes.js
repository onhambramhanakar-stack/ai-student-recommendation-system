const express = require('express');
const { pool, parseJsonField } = require('../config/db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Protect all Admin Panel routes with JWT + admin role verification
router.use(authenticateToken, requireAdmin);

/**
 * GET /api/admin/overview
 * Platform KPI cards for Admin Panel (Module 11).
 */
router.get('/overview', async (req, res, next) => {
  try {
    const [[studentsRow]] = await pool.query(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'student'"
    );
    const [[profilesRow]] = await pool.query(
      'SELECT COUNT(*) AS count FROM student_profiles'
    );
    const [[resourcesRow]] = await pool.query(
      'SELECT COUNT(*) AS count FROM learning_resources'
    );
    const [[assessmentsRow]] = await pool.query(
      'SELECT COUNT(*) AS count FROM assessment_attempts'
    );

    const [careers] = await pool.query('SELECT slug, title FROM careers ORDER BY id ASC');

    return res.json({
      kpis: {
        registeredStudents: Number(studentsRow.count || 0),
        careerProfiles: Number(profilesRow.count || 0),
        learningResources: Number(resourcesRow.count || 0),
        assessmentsTaken: Number(assessmentsRow.count || 0),
      },
      careers,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/students?search=pratik
 * Searchable table of registered students with profile metrics and top AI career match.
 */
router.get('/students', async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();

    const [rows] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.department, u.year_of_study, u.created_at,
              sp.degree, sp.branch, sp.cgpa, sp.technical_skills, sp.areas_of_interest,
              (SELECT COUNT(DISTINCT a.category) FROM assessment_attempts a WHERE a.user_id = u.id) AS assessments_done,
              (SELECT COUNT(*) FROM assessment_attempts a WHERE a.user_id = u.id) AS total_attempts,
              (SELECT c.title FROM recommendations r
               JOIN careers c ON c.id = r.career_id
               WHERE r.user_id = u.id
               ORDER BY r.match_score DESC
               LIMIT 1) AS top_career,
              (SELECT r.match_score FROM recommendations r
               WHERE r.user_id = u.id
               ORDER BY r.match_score DESC
               LIMIT 1) AS top_match_score
       FROM users u
       LEFT JOIN student_profiles sp ON sp.user_id = u.id
       WHERE u.role = 'student'
       ORDER BY u.id ASC`
    );

    let students = rows.map((row) => {
      const skills = parseJsonField(row.technical_skills, []);
      const interests = parseJsonField(row.areas_of_interest, []);
      return {
        id: row.id,
        full_name: row.full_name,
        email: row.email,
        department: row.branch || row.department,
        year_of_study: row.year_of_study,
        degree: row.degree || 'B.E. / B.Tech',
        cgpa: Number(row.cgpa || 0),
        skills_count: skills.length,
        technical_skills: skills,
        areas_of_interest: interests,
        assessments_done: Number(row.assessments_done || 0),
        total_attempts: Number(row.total_attempts || 0),
        top_career: row.top_career || 'Pending Analysis',
        top_match_score: row.top_match_score ? Number(row.top_match_score) : null,
        created_at: row.created_at,
      };
    });

    if (search) {
      students = students.filter(
        (st) =>
          st.full_name.toLowerCase().includes(search) ||
          st.email.toLowerCase().includes(search) ||
          (st.department || '').toLowerCase().includes(search) ||
          (st.top_career || '').toLowerCase().includes(search)
      );
    }

    return res.json({ students });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/admin/resources
 * Lists all learning resources for administration.
 */
router.get('/resources', async (req, res, next) => {
  try {
    const [resources] = await pool.query(
      'SELECT * FROM learning_resources ORDER BY id DESC'
    );
    return res.json({ resources });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/admin/resources
 * Adds a new Course, Certification, Project, or Practice resource to MySQL.
 */
router.post('/resources', async (req, res, next) => {
  try {
    const {
      title,
      resource_type,
      provider,
      difficulty,
      duration,
      target_skill,
      related_career_slug,
      url,
      description,
    } = req.body;

    if (!title || !resource_type || !provider || !duration || !target_skill || !url) {
      return res.status(400).json({
        error: 'Title, resource type, provider, duration, target skill, and URL are required.',
      });
    }

    const allowedTypes = ['Course', 'Certification', 'Project', 'Practice'];
    const allowedDifficulties = ['Beginner', 'Intermediate', 'Advanced'];

    if (!allowedTypes.includes(resource_type)) {
      return res.status(400).json({ error: 'Invalid resource_type.' });
    }

    const cleanDifficulty = allowedDifficulties.includes(difficulty) ? difficulty : 'Intermediate';
    const cleanUrl = String(url).trim().startsWith('http')
      ? String(url).trim()
      : `https://${String(url).trim()}`;

    const [result] = await pool.query(
      `INSERT INTO learning_resources
        (title, resource_type, provider, difficulty, duration, target_skill, related_career_slug, url, description, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(title).trim(),
        resource_type,
        String(provider).trim(),
        cleanDifficulty,
        String(duration).trim(),
        String(target_skill).trim(),
        related_career_slug ? String(related_career_slug).trim() : null,
        cleanUrl,
        String(description || '').trim(),
        req.user.id,
      ]
    );

    const [createdRows] = await pool.query(
      'SELECT * FROM learning_resources WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      message: 'Learning resource added to catalog.',
      resource: createdRows[0],
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * DELETE /api/admin/resources/:id
 * Removes a learning resource from the catalog.
 */
router.delete('/resources/:id', async (req, res, next) => {
  try {
    const resourceId = Number(req.params.id);
    if (!Number.isInteger(resourceId) || resourceId <= 0) {
      return res.status(400).json({ error: 'Invalid resource ID.' });
    }

    const [result] = await pool.query('DELETE FROM learning_resources WHERE id = ?', [
      resourceId,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Learning resource not found.' });
    }

    return res.json({ message: 'Learning resource deleted.', id: resourceId });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
