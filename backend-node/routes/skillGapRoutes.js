const express = require('express');
const axios = require('axios');
const { pool, parseJsonField } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  ML_SERVICE_URL,
  getOrCreateProfile,
  getUserRecommendations,
  computeSkillOverlap,
  normalizeSkill,
} = require('../services/recommendationService');

const router = express.Router();

/**
 * GET /api/skill-gap?careerSlug=ai-ml-engineer
 * Computes technical readiness meter, matched skills, missing skills, and gap-closing courses.
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const profile = await getOrCreateProfile(userId);
    const [careersRows] = await pool.query('SELECT * FROM careers ORDER BY id ASC');

    if (careersRows.length === 0) {
      return res.status(404).json({ error: 'Career catalog is empty.' });
    }

    let selectedSlug = String(req.query.careerSlug || '').trim();
    if (!selectedSlug) {
      const recResult = await getUserRecommendations(userId, false);
      selectedSlug = recResult.recommendations?.[0]?.slug || careersRows[0].slug;
    }

    const selectedCareer =
      careersRows.find((c) => c.slug === selectedSlug) || careersRows[0];
    const requiredSkills = parseJsonField(selectedCareer.required_skills, []);

    let gapData = null;
    try {
      const mlRes = await axios.post(
        `${ML_SERVICE_URL}/api/ml/skill-gap`,
        {
          career_slug: selectedCareer.slug,
          technical_skills: profile.technical_skills,
        },
        { timeout: 3500 }
      );
      gapData = mlRes.data;
    } catch {
      const { matched, missing, readiness } = computeSkillOverlap(
        profile.technical_skills,
        requiredSkills
      );
      const status =
        readiness >= 80 ? 'Job Ready' : readiness >= 50 ? 'Almost Ready' : 'Needs Upskilling';
      gapData = {
        slug: selectedCareer.slug,
        title: selectedCareer.title,
        domain: selectedCareer.domain,
        avg_salary_inr: selectedCareer.avg_salary_inr,
        growth_outlook: selectedCareer.growth_outlook,
        readiness_percent: readiness,
        readiness_status: status,
        required_skills: requiredSkills,
        matched_skills: matched,
        missing_skills: missing,
      };
    }

    // Pull live gap-closing resources directly from MySQL learning_resources
    const [resources] = await pool.query(
      'SELECT * FROM learning_resources ORDER BY id DESC'
    );
    const missingNormSet = new Set(
      (gapData.missing_skills || []).map(normalizeSkill)
    );
    const recommendedResources = resources.filter(
      (resItem) =>
        missingNormSet.has(normalizeSkill(resItem.target_skill)) ||
        resItem.related_career_slug === selectedCareer.slug
    );

    return res.json({
      careers: careersRows.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        domain: c.domain,
      })),
      analysis: {
        ...gapData,
        career_id: selectedCareer.id,
        description: selectedCareer.description,
        recommended_resources: recommendedResources.slice(0, 8),
      },
      studentSkills: profile.technical_skills,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
