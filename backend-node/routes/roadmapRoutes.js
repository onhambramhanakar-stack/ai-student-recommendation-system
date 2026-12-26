const express = require('express');
const { pool, parseJsonField } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const { getUserRecommendations } = require('../services/recommendationService');

const router = express.Router();

/**
 * GET /api/roadmap?careerSlug=ai-ml-engineer
 * Returns career selector list, selected career's 5 milestones, and live completion progress.
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [careers] = await pool.query(
      'SELECT id, slug, title, domain, avg_salary_inr, growth_outlook FROM careers ORDER BY id ASC'
    );

    if (careers.length === 0) {
      return res.status(404).json({ error: 'No careers found.' });
    }

    let selectedSlug = String(req.query.careerSlug || '').trim();
    if (!selectedSlug) {
      const recResult = await getUserRecommendations(userId, false);
      selectedSlug = recResult.recommendations?.[0]?.slug || careers[0].slug;
    }

    const selectedCareer = careers.find((c) => c.slug === selectedSlug) || careers[0];

    const [milestoneRows] = await pool.query(
      `SELECT m.id, m.career_id, m.step_number, m.title, m.description,
              m.estimated_duration, m.key_deliverable, m.focus_skills,
              COALESCE(p.is_completed, FALSE) AS is_completed,
              p.completed_at
       FROM roadmap_milestones m
       LEFT JOIN student_roadmap_progress p
         ON p.milestone_id = m.id AND p.user_id = ?
       WHERE m.career_id = ?
       ORDER BY m.step_number ASC`,
      [userId, selectedCareer.id]
    );

    const milestones = milestoneRows.map((row) => ({
      ...row,
      focus_skills: parseJsonField(row.focus_skills, []),
      is_completed: Boolean(row.is_completed),
    }));

    const completedCount = milestones.filter((m) => m.is_completed).length;
    const totalCount = milestones.length || 5;
    const progressPercent = Math.round((completedCount / totalCount) * 100);

    return res.json({
      careers,
      selectedCareer,
      milestones,
      progress: {
        completedCount,
        totalCount,
        progressPercent,
      },
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/roadmap/toggle
 * Persists milestone checkbox completion status in MySQL student_roadmap_progress.
 */
router.post('/toggle', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const milestoneId = Number(req.body.milestoneId);
    const isCompleted = Boolean(req.body.isCompleted);

    if (!Number.isInteger(milestoneId) || milestoneId <= 0) {
      return res.status(400).json({ error: 'Valid milestoneId is required.' });
    }

    const [milestoneRows] = await pool.query(
      'SELECT id, career_id, title FROM roadmap_milestones WHERE id = ?',
      [milestoneId]
    );
    if (milestoneRows.length === 0) {
      return res.status(404).json({ error: 'Roadmap milestone not found.' });
    }

    const careerId = milestoneRows[0].career_id;

    await pool.query(
      `INSERT INTO student_roadmap_progress (user_id, milestone_id, is_completed, completed_at)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_completed = VALUES(is_completed),
         completed_at = VALUES(completed_at),
         updated_at = CURRENT_TIMESTAMP`,
      [userId, milestoneId, isCompleted, isCompleted ? new Date() : null]
    );

    const [counts] = await pool.query(
      `SELECT COUNT(m.id) AS total_count,
              SUM(CASE WHEN p.is_completed = TRUE THEN 1 ELSE 0 END) AS completed_count
       FROM roadmap_milestones m
       LEFT JOIN student_roadmap_progress p
         ON p.milestone_id = m.id AND p.user_id = ?
       WHERE m.career_id = ?`,
      [userId, careerId]
    );

    const totalCount = Number(counts[0]?.total_count || 5);
    const completedCount = Number(counts[0]?.completed_count || 0);

    return res.json({
      message: isCompleted
        ? `Milestone "${milestoneRows[0].title}" marked completed.`
        : `Milestone "${milestoneRows[0].title}" marked incomplete.`,
      milestoneId,
      isCompleted,
      progress: {
        completedCount,
        totalCount,
        progressPercent: Math.round((completedCount / totalCount) * 100),
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
