const express = require('express');
const axios = require('axios');
const { pool } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  ML_SERVICE_URL,
  getOrCreateProfile,
  getLatestAssessmentSummary,
  getUserRecommendations,
  normalizeSkill,
} = require('../services/recommendationService');

const router = express.Router();

/**
 * Assemble complete student telemetry from MySQL for the AI Monitoring Agent.
 */
async function buildStudentTelemetry(userId) {
  const profile = await getOrCreateProfile(userId);
  const assessmentSummary = await getLatestAssessmentSummary(userId);
  const recResult = await getUserRecommendations(userId, false);
  const recommendations = recResult.recommendations || [];
  const topCareer = recommendations[0] || null;

  let completedCount = 0;
  let totalCount = 5;
  let nextMilestoneTitle = '';

  if (topCareer && topCareer.career_id) {
    const [milestones] = await pool.query(
      `SELECT m.id, m.step_number, m.title, COALESCE(p.is_completed, FALSE) AS is_completed
       FROM roadmap_milestones m
       LEFT JOIN student_roadmap_progress p
         ON p.milestone_id = m.id AND p.user_id = ?
       WHERE m.career_id = ?
       ORDER BY m.step_number ASC`,
      [userId, topCareer.career_id]
    );
    totalCount = milestones.length || 5;
    completedCount = milestones.filter((m) => Boolean(m.is_completed)).length;
    const nextPending = milestones.find((m) => !m.is_completed);
    nextMilestoneTitle = nextPending ? nextPending.title : '';
  }

  const sectionScoresMap = {};
  for (const [cat, attempt] of Object.entries(assessmentSummary.latestByCategory || {})) {
    sectionScoresMap[cat] = attempt.section_scores || {};
  }

  return {
    profile,
    recommendations,
    assessments: {
      aptitude_score: assessmentSummary.aptitude_score,
      skill_score: assessmentSummary.skill_score,
      interest_score: assessmentSummary.interest_score,
      strength_tags: assessmentSummary.strength_tags,
      interest_tags: assessmentSummary.interest_tags,
      section_scores: sectionScoresMap,
    },
    roadmap: {
      completed_count: completedCount,
      total_count: totalCount,
      next_milestone_title: nextMilestoneTitle,
    },
  };
}

/**
 * Local Node fallback report if Python ML service is temporarily offline.
 */
async function buildFallbackMonitor(telemetry) {
  const { profile, assessments, roadmap, recommendations } = telemetry;
  const top = recommendations[0] || null;
  const second = recommendations[1] || null;
  const skills = profile.technical_skills || [];
  const cgpa = Number(profile.cgpa || 0);

  const profilePct = Math.min(
    100,
    (cgpa > 0 ? 25 : 0) +
      (skills.length >= 5 ? 30 : skills.length >= 2 ? 18 : 5) +
      ((profile.areas_of_interest || []).length >= 2 ? 20 : 10) +
      ((profile.soft_skills || []).length >= 2 ? 10 : 0) +
      (profile.career_goals ? 15 : 0)
  );

  const scores = [assessments.aptitude_score, assessments.skill_score, assessments.interest_score].filter(
    (s) => s !== null && s !== undefined
  );
  const completedCats = scores.length;
  const avgAssess = completedCats ? scores.reduce((a, b) => a + Number(b), 0) / completedCats : 0;

  const weakTopics = [];
  for (const [cat, map] of Object.entries(assessments.section_scores || {})) {
    if (cat === 'interest' || !map) continue;
    for (const [topic, pct] of Object.entries(map)) {
      if (Number(pct) < 75) {
        weakTopics.push({ category: cat, topic, score: Number(pct) });
      }
    }
  }
  weakTopics.sort((a, b) => a.score - b.score);

  const readiness = top ? Number(top.readiness_percent || 0) : 0;
  const roadmapPct = Math.round((roadmap.completed_count / Math.max(1, roadmap.total_count)) * 100);
  const momentumScore = Math.max(
    15,
    Math.min(
      99,
      Math.round(
        0.25 * profilePct +
          0.25 * (avgAssess * (completedCats / 3)) +
          0.3 * readiness +
          0.2 * roadmapPct
      )
    )
  );

  const [resources] = await pool.query('SELECT * FROM learning_resources ORDER BY id DESC');
  const missing = top?.missing_skills || [];
  const baseScore = top ? Number(top.match_score) : 0;

  const skillImprovementPlan = missing.slice(0, 4).map((skill, idx) => {
    const boost = Number((4.8 - idx * 0.7).toFixed(1));
    const matchRes = resources.find(
      (r) => normalizeSkill(r.target_skill) === normalizeSkill(skill)
    );
    return {
      rank: idx + 1,
      skill,
      priority: idx < 2 ? 'Critical' : 'Recommended',
      projected_match_boost: boost,
      projected_new_score: Number(Math.min(98.5, baseScore + boost).toFixed(1)),
      study_time: idx < 2 ? '2–3 Weeks' : '1–2 Weeks',
      difficulty: idx === 0 ? 'Intermediate' : 'Beginner',
      steps: [
        `Master the foundational architecture and core patterns of ${skill}.`,
        `Practice hands-on exercises applying ${skill} to real datasets or APIs.`,
        `Integrate ${skill} directly into a portfolio project and document benchmarks.`,
      ],
      micro_task: `Build a focused mini-project showcasing practical ${skill} proficiency on GitHub.`,
      recommended_resource: matchRes || null,
    };
  });

  return {
    agent_name: 'CareerAI Autonomous Mentor Agent',
    monitoring_active: true,
    monitored_modules_count: 4,
    momentum_score: momentumScore,
    momentum_label:
      momentumScore >= 80
        ? 'Placement Ready Momentum'
        : momentumScore >= 60
        ? 'Strong Upward Trajectory'
        : 'Building Core Momentum',
    top_career: top
      ? {
          slug: top.slug,
          title: top.title,
          match_score: top.match_score,
          readiness_percent: top.readiness_percent,
          avg_salary_inr: top.avg_salary_inr,
        }
      : null,
    secondary_career: second
      ? { slug: second.slug, title: second.title, match_score: second.match_score }
      : null,
    module_monitors: [
      {
        id: 'profile',
        title: 'Career Profile Monitor',
        metric: `${profilePct}% Complete`,
        status: profilePct >= 80 ? 'strong' : profilePct >= 55 ? 'attention' : 'action_needed',
        insight: `Tracking ${skills.length} technical skills and ${cgpa.toFixed(2)} CGPA.`,
        action_label: 'Refine Profile',
        action_path: '/profile',
      },
      {
        id: 'assessments',
        title: 'Assessment Diagnostics',
        metric: `${completedCats}/3 Done · ${Math.round(avgAssess)}% Avg`,
        status: completedCats === 3 && avgAssess >= 75 ? 'strong' : 'attention',
        insight: weakTopics.length
          ? `Weak sub-topics spotted: ${weakTopics.slice(0, 2).map((w) => `${w.topic} (${w.score}%)`).join(', ')}.`
          : 'Complete all 3 assessments to maximize recommendation accuracy.',
        action_label: 'Improve Scores',
        action_path: '/assessments',
      },
      {
        id: 'skills',
        title: 'Target Skill Readiness',
        metric: `${Math.round(readiness)}% Ready`,
        status: readiness >= 75 ? 'strong' : readiness >= 45 ? 'attention' : 'action_needed',
        insight: top
          ? `${missing.length} skill gap(s) remaining for ${top.title}.`
          : 'Add core skills to evaluate readiness.',
        action_label: 'Close Skill Gaps',
        action_path: top ? `/skill-gap?career=${top.slug}` : '/skill-gap',
      },
      {
        id: 'roadmap',
        title: 'Roadmap Execution',
        metric: `${roadmap.completed_count}/${roadmap.total_count} Steps`,
        status: roadmapPct >= 60 ? 'strong' : roadmapPct >= 20 ? 'attention' : 'action_needed',
        insight: roadmap.next_milestone_title
          ? `Next milestone: ${roadmap.next_milestone_title}.`
          : 'Roadmap milestones on track!',
        action_label: 'Continue Roadmap',
        action_path: top ? `/roadmap?career=${top.slug}` : '/roadmap',
      },
    ],
    weak_topics: weakTopics,
    skill_improvement_plan: skillImprovementPlan,
    new_suggestions: {
      emerging_tech: [
        {
          name: 'AI Agents, RAG & Applied LLM Workflows',
          tag: 'High Demand 2026',
          reason: 'Combining structured backends with intelligent AI monitoring sets top student portfolios apart.',
        },
        {
          name: 'Containerized MLOps & Cloud CI/CD',
          tag: 'Production Edge',
          reason: 'Shipping Dockerized apps with health checks proves real industry readiness.',
        },
        {
          name: 'System Design & Performance Profiling',
          tag: 'Interview Multiplier',
          reason: 'Essential for high-package product engineering and AI systems interviews.',
        },
      ],
      project_ideas: [
        {
          title: `End-to-End ${top?.title || 'AI'} Capstone with Live Analytics`,
          difficulty: 'Intermediate',
          duration: '2–3 Weeks',
          impact: 'Demonstrates full lifecycle design from data/schema to deployed responsive UI.',
          skills_gained: missing.slice(0, 3).length ? missing.slice(0, 3) : ['Docker', 'System Design'],
        },
        {
          title: 'Automated Skill Benchmark & Portfolio Generator',
          difficulty: 'Beginner–Intermediate',
          duration: '2 Weeks',
          impact: 'Combines REST APIs, clean visualizations, and test coverage into a public showcase.',
          skills_gained: ['REST APIs', 'Git', 'Testing'],
        },
      ],
      weekly_focus: [
        skillImprovementPlan[0]
          ? `Focus 45 mins/day on ${skillImprovementPlan[0].skill} (+${skillImprovementPlan[0].projected_match_boost}% projected match boost).`
          : 'Ship a documented capstone project to GitHub.',
        weakTopics[0]
          ? `Review ${weakTopics[0].topic} (${weakTopics[0].score}%) and retake the ${weakTopics[0].category} assessment.`
          : 'Maintain assessment sharpness with weekly coding & SQL drills.',
        roadmap.next_milestone_title
          ? `Complete roadmap step: ${roadmap.next_milestone_title}.`
          : 'Explore secondary career paths to broaden versatility.',
      ],
    },
  };
}

/**
 * GET /api/agent/monitor
 * Returns full live AI monitoring report across all student modules.
 */
router.get('/monitor', authenticateToken, async (req, res, next) => {
  try {
    const telemetry = await buildStudentTelemetry(req.user.id);
    try {
      const mlRes = await axios.post(`${ML_SERVICE_URL}/api/ml/agent/monitor`, telemetry, {
        timeout: 5500,
      });
      return res.json({
        ...mlRes.data,
        source: 'python-ml-agent',
      });
    } catch (err) {
      console.warn(`[AI Agent] Python ML agent unreachable (${err.message}); using Node fallback.`);
      const fallback = await buildFallbackMonitor(telemetry);
      return res.json({
        ...fallback,
        source: 'node-fallback-agent',
      });
    }
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/agent/chat
 * Interactive AI Career Mentor coaching endpoint grounded in student's MySQL telemetry.
 */
router.post('/chat', authenticateToken, async (req, res, next) => {
  try {
    const message = String(req.body.message || '').trim();
    if (!message) {
      return res.status(400).json({ error: 'Please enter a message for the AI Mentor Agent.' });
    }

    const telemetry = await buildStudentTelemetry(req.user.id);
    try {
      const mlRes = await axios.post(
        `${ML_SERVICE_URL}/api/ml/agent/chat`,
        { ...telemetry, message },
        { timeout: 5500 }
      );
      return res.json({ ...mlRes.data, source: 'python-ml-agent' });
    } catch {
      const report = await buildFallbackMonitor(telemetry);
      const top = report.top_career;
      const firstPlan = report.skill_improvement_plan[0];
      return res.json({
        source: 'node-fallback-agent',
        reply: `Your AI Momentum Score is **${report.momentum_score}/100** (${report.momentum_label}) with **${top?.title || 'your target role'}** leading at **${top?.match_score || 0}%**. ${
          firstPlan
            ? `Your highest-impact next skill is **${firstPlan.skill}** (+${firstPlan.projected_match_boost}% projected boost). Start with: ${firstPlan.steps[0]}`
            : 'Focus on shipping a standout capstone project and exploring emerging AI/Cloud tech!'
        }`,
        highlights: report.new_suggestions.weekly_focus,
        suggested_actions: [
          { label: 'Skill Gap Analysis', path: top ? `/skill-gap?career=${top.slug}` : '/skill-gap' },
          { label: 'Browse Courses', path: '/courses' },
        ],
        follow_up_prompts: [
          'How do I boost my top career match %?',
          'Build a 7-day learning plan for my #1 missing skill',
          'Suggest a fresh capstone project idea for me',
          'Analyze my weak assessment areas',
        ],
      });
    }
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
