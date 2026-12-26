const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  getOrCreateProfile,
  generateAndStoreRecommendations,
  normalizeSkill,
} = require('../services/recommendationService');

const router = express.Router();

function sanitizeStringArray(input) {
  if (!Array.isArray(input)) return [];
  const seen = new Set();
  const clean = [];
  for (const item of input) {
    const trimmed = String(item || '').trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      clean.push(trimmed);
    }
  }
  return clean;
}

/**
 * GET /api/profile
 * Fetches the logged-in student's complete Career Profile (Module 2).
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const profile = await getOrCreateProfile(req.user.id);
    return res.json({ profile });
  } catch (err) {
    return next(err);
  }
});

/**
 * PUT /api/profile
 * Updates student's Career Profile in MySQL and recalculates AI recommendations live.
 */
router.put('/', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    await getOrCreateProfile(userId);

    const degree = String(req.body.degree || 'B.E. / B.Tech').trim();
    const branch = String(req.body.branch || 'Computer Engineering').trim();
    const parsedCgpa = Number(req.body.cgpa);
    const cgpa = Number.isFinite(parsedCgpa)
      ? Math.min(10, Math.max(0, Number(parsedCgpa.toFixed(2))))
      : 0;

    const technicalSkills = sanitizeStringArray(req.body.technical_skills);
    const areasOfInterest = sanitizeStringArray(req.body.areas_of_interest);
    const softSkills = sanitizeStringArray(req.body.soft_skills);
    const preferredSubjects = sanitizeStringArray(req.body.preferred_subjects);
    const achievements = String(req.body.achievements || '').trim();
    const careerGoals = String(req.body.career_goals || '').trim();

    await pool.query(
      `UPDATE student_profiles
       SET degree = ?,
           branch = ?,
           cgpa = ?,
           technical_skills = ?,
           areas_of_interest = ?,
           soft_skills = ?,
           preferred_subjects = ?,
           achievements = ?,
           career_goals = ?
       WHERE user_id = ?`,
      [
        degree,
        branch,
        cgpa,
        JSON.stringify(technicalSkills),
        JSON.stringify(areasOfInterest),
        JSON.stringify(softSkills),
        JSON.stringify(preferredSubjects),
        achievements,
        careerGoals,
        userId,
      ]
    );

    await pool.query('UPDATE users SET department = ? WHERE id = ?', [branch, userId]);

    const refreshed = await generateAndStoreRecommendations(userId);

    return res.json({
      message: 'Career profile saved and AI recommendations recalculated.',
      profile: refreshed.profile,
      recommendations: refreshed.recommendations,
      ml_source: refreshed.source,
      engine: refreshed.engine,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/profile/skills/add
 * Quickly marks a missing skill as acquired from Skill Gap Analysis,
 * appends it to technical_skills, and recalculates AI recommendations live.
 */
router.post('/skills/add', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const rawSkill = String(req.body.skill || '').trim();
    if (!rawSkill) {
      return res.status(400).json({ error: 'Skill name is required.' });
    }

    const profile = await getOrCreateProfile(userId);
    const existingSkills = profile.technical_skills || [];
    const normNew = normalizeSkill(rawSkill);
    const alreadyExists = existingSkills.some((s) => normalizeSkill(s) === normNew);

    const updatedSkills = alreadyExists ? existingSkills : [...existingSkills, rawSkill];

    await pool.query(
      'UPDATE student_profiles SET technical_skills = ? WHERE user_id = ?',
      [JSON.stringify(updatedSkills), userId]
    );

    const refreshed = await generateAndStoreRecommendations(userId);

    return res.json({
      message: alreadyExists
        ? `"${rawSkill}" is already in your technical skills.`
        : `Added "${rawSkill}" to your profile and recalculated AI career matches.`,
      added: !alreadyExists,
      profile: refreshed.profile,
      recommendations: refreshed.recommendations,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
