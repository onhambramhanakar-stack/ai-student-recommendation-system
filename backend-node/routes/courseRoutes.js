const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  getUserRecommendations,
  normalizeSkill,
} = require('../services/recommendationService');

const router = express.Router();

/**
 * GET /api/courses?type=Course&search=python&onlyGaps=true
 * Returns filterable learning resources highlighting items that close the student's skill gaps.
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const typeFilter = String(req.query.type || 'All').trim();
    const search = String(req.query.search || '').trim().toLowerCase();
    const onlyGaps = req.query.onlyGaps === 'true';

    const recResult = await getUserRecommendations(userId, false);
    const topRecs = (recResult.recommendations || []).slice(0, 3);
    const primaryCareer = topRecs[0] || null;

    const topMissingSet = new Set();
    const primaryMissingSet = new Set();

    topRecs.forEach((rec, index) => {
      (rec.missing_skills || []).forEach((skill) => {
        const norm = normalizeSkill(skill);
        topMissingSet.add(norm);
        if (index === 0) primaryMissingSet.add(norm);
      });
    });

    const [rows] = await pool.query(
      'SELECT * FROM learning_resources ORDER BY created_at DESC, id DESC'
    );

    let enriched = rows.map((item) => {
      const targetNorm = normalizeSkill(item.target_skill);
      const closesPrimaryGap = primaryMissingSet.has(targetNorm);
      const closesSkillGap = closesPrimaryGap || topMissingSet.has(targetNorm);
      const matchesPrimaryCareer = Boolean(
        primaryCareer && item.related_career_slug === primaryCareer.slug
      );

      return {
        ...item,
        closes_primary_gap: closesPrimaryGap,
        closes_skill_gap: closesSkillGap,
        matches_primary_career: matchesPrimaryCareer,
      };
    });

    if (typeFilter && typeFilter !== 'All') {
      enriched = enriched.filter((item) => item.resource_type === typeFilter);
    }

    if (onlyGaps) {
      enriched = enriched.filter((item) => item.closes_skill_gap);
    }

    if (search) {
      enriched = enriched.filter(
        (item) =>
          item.title.toLowerCase().includes(search) ||
          item.provider.toLowerCase().includes(search) ||
          item.target_skill.toLowerCase().includes(search) ||
          (item.description || '').toLowerCase().includes(search)
      );
    }

    // Prioritize resources closing primary career gaps, then top-3 gaps, then newest
    enriched.sort((a, b) => {
      const scoreA =
        (a.closes_primary_gap ? 4 : 0) +
        (a.closes_skill_gap ? 2 : 0) +
        (a.matches_primary_career ? 1 : 0);
      const scoreB =
        (b.closes_primary_gap ? 4 : 0) +
        (b.closes_skill_gap ? 2 : 0) +
        (b.matches_primary_career ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.id - a.id;
    });

    return res.json({
      primaryCareer: primaryCareer
        ? {
            slug: primaryCareer.slug,
            title: primaryCareer.title,
            missing_skills: primaryCareer.missing_skills,
          }
        : null,
      gapSkills: Array.from(primaryMissingSet),
      totalCount: enriched.length,
      gapClosingCount: enriched.filter((r) => r.closes_skill_gap).length,
      resources: enriched,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
