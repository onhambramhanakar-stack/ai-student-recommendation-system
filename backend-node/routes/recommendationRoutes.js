const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  getOrCreateProfile,
  getLatestAssessmentSummary,
  generateAndStoreRecommendations,
  getUserRecommendations,
} = require('../services/recommendationService');

const router = express.Router();

/**
 * GET /api/recommendations
 * Returns ranked AI career recommendations (pass ?refresh=true to re-run Python ML engine).
 */
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const result = await getUserRecommendations(req.user.id, forceRefresh);
    return res.json({
      engine: result.engine,
      source: result.source,
      recommendations: result.recommendations,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/recommendations/refresh (also mounted as POST /api/ml/recommend)
 * Triggers fresh Scikit-learn TF-IDF scoring via the Python Flask ML service.
 */
router.post('/run', authenticateToken, async (req, res, next) => {
  try {
    const overridePayload =
      req.body && Object.keys(req.body).length > 0 && Array.isArray(req.body.technical_skills)
        ? req.body
        : null;
    const result = await generateAndStoreRecommendations(req.user.id, overridePayload);
    return res.json({
      engine: result.engine,
      source: result.source,
      recommendations: result.recommendations,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/recommendations/dashboard
 * Consolidated Dashboard KPIs, Chart.js match data, and Career Readiness Checklist.
 */
router.get('/dashboard', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const profile = await getOrCreateProfile(userId);
    const assessmentSummary = await getLatestAssessmentSummary(userId);
    const recResult = await getUserRecommendations(userId, false);
    const recommendations = recResult.recommendations || [];
    const topMatch = recommendations[0] || null;

    const [progressRows] = await pool.query(
      'SELECT COUNT(*) AS completed_count FROM student_roadmap_progress WHERE user_id = ? AND is_completed = TRUE',
      [userId]
    );
    const completedMilestones = Number(progressRows[0]?.completed_count || 0);

    const hasProfile =
      Number(profile.cgpa) > 0 &&
      (profile.technical_skills || []).length >= 3 &&
      (profile.areas_of_interest || []).length >= 1;

    const checklist = [
      {
        id: 'profile',
        title: 'Complete Academic & Technical Career Profile',
        description: hasProfile
          ? `${profile.technical_skills.length} skills & ${profile.cgpa} CGPA recorded`
          : 'Add your CGPA, technical skills, and career interests',
        completed: hasProfile,
        path: '/profile',
      },
      {
        id: 'aptitude',
        title: 'Complete Aptitude Assessment',
        description: assessmentSummary.aptitude_score !== null
          ? `Latest Score: ${assessmentSummary.aptitude_score}%`
          : 'Evaluate quantitative, logical, and verbal reasoning',
        completed: assessmentSummary.aptitude_score !== null,
        path: '/assessments?tab=aptitude',
      },
      {
        id: 'skill',
        title: 'Complete Technical Skill Assessment',
        description: assessmentSummary.skill_score !== null
          ? `Latest Score: ${assessmentSummary.skill_score}%`
          : 'Benchmark DSA, SQL, ML, React, and Web API proficiency',
        completed: assessmentSummary.skill_score !== null,
        path: '/assessments?tab=skill',
      },
      {
        id: 'interest',
        title: 'Complete Interest & RIASEC Assessment',
        description: assessmentSummary.interest_score !== null
          ? `Top Traits: ${assessmentSummary.interest_tags.slice(0, 2).join(', ') || 'Profiled'}`
          : 'Discover your RIASEC and engineering domain alignment',
        completed: assessmentSummary.interest_score !== null,
        path: '/assessments?tab=interest',
      },
      {
        id: 'skill-gap',
        title: 'Review Skill Gap Analysis for Top Match',
        description: topMatch
          ? `${topMatch.matched_skills.length}/${topMatch.required_skills.length} skills ready for ${topMatch.title}`
          : 'Inspect missing skills for your target career',
        completed: Boolean(topMatch && topMatch.readiness_percent >= 60),
        path: topMatch ? `/skill-gap?career=${topMatch.slug}` : '/skill-gap',
      },
      {
        id: 'roadmap',
        title: 'Track 5-Step Career Roadmap Milestones',
        description:
          completedMilestones > 0
            ? `${completedMilestones} roadmap milestone${completedMilestones > 1 ? 's' : ''} completed`
            : 'Start checking off structured career milestones',
        completed: completedMilestones > 0,
        path: topMatch ? `/roadmap?career=${topMatch.slug}` : '/roadmap',
      },
    ];

    return res.json({
      kpis: {
        cgpa: Number(profile.cgpa || 0),
        skillsCount: (profile.technical_skills || []).length,
        assessmentsDone: assessmentSummary.completedCategories.length,
        assessmentsTotal: 3,
        topMatchScore: topMatch ? topMatch.match_score : 0,
        topMatchTitle: topMatch ? topMatch.title : 'Complete Profile',
        topMatchSlug: topMatch ? topMatch.slug : null,
        completedMilestones,
      },
      chartCareers: recommendations.slice(0, 6).map((rec) => ({
        slug: rec.slug,
        title: rec.title,
        match_score: rec.match_score,
        skill_fit: rec.skill_fit,
        interest_fit: rec.interest_fit,
        aptitude_fit: rec.aptitude_fit,
      })),
      topRecommendations: recommendations.slice(0, 3),
      checklist,
      profile,
      assessmentSummary,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
