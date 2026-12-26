const express = require('express');
const { pool, parseJsonField } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');
const {
  generateAndStoreRecommendations,
  getLatestAssessmentSummary,
} = require('../services/recommendationService');

const router = express.Router();

/**
 * GET /api/assessments/questions
 * Returns aptitude, skill, and interest questions grouped by category.
 */
router.get('/questions', authenticateToken, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, category, sub_topic, question_text, options, option_traits, display_order
       FROM assessment_questions
       ORDER BY FIELD(category, 'aptitude', 'skill', 'interest'), display_order ASC, id ASC`
    );

    const grouped = { aptitude: [], skill: [], interest: [] };
    for (const row of rows) {
      const item = {
        id: row.id,
        category: row.category,
        sub_topic: row.sub_topic,
        question_text: row.question_text,
        options: parseJsonField(row.options, []),
        option_traits: parseJsonField(row.option_traits, null),
        display_order: row.display_order,
      };
      if (grouped[row.category]) {
        grouped[row.category].push(item);
      }
    }

    return res.json({ questions: grouped });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/assessments/submit
 * Grades Aptitude (Module 3), Skill (Module 4), or Interest RIASEC (Module 5) quiz,
 * saves the attempt to MySQL, and recalculates AI recommendations live.
 */
router.post('/submit', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { category, answers } = req.body;

    if (!['aptitude', 'skill', 'interest'].includes(category)) {
      return res.status(400).json({ error: 'Category must be aptitude, skill, or interest.' });
    }
    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ error: 'Answers map is required.' });
    }

    const [questions] = await pool.query(
      `SELECT id, sub_topic, question_text, options, correct_option, option_traits, explanation
       FROM assessment_questions
       WHERE category = ?
       ORDER BY display_order ASC, id ASC`,
      [category]
    );

    if (questions.length === 0) {
      return res.status(404).json({ error: `No questions found for ${category} assessment.` });
    }

    let score = 0;
    let correctAnswers = 0;
    const totalQuestions = questions.length;
    const sectionScores = {};
    let strengthTags = [];

    if (category === 'interest') {
      const riasecCounts = {
        Investigative: 0,
        Realistic: 0,
        Artistic: 0,
        Conventional: 0,
        Enterprising: 0,
        Social: 0,
      };
      const domainCounts = {};
      let answeredCount = 0;

      for (const q of questions) {
        const selected = answers[String(q.id)] ?? answers[q.id];
        if (selected === undefined || selected === null) continue;
        answeredCount += 1;
        const traits = parseJsonField(q.option_traits, []);
        const traitPair = traits[Number(selected)];
        if (traitPair) {
          const [riasecCode, domainLabel] = String(traitPair).split('|').map((s) => s.trim());
          if (riasecCode && riasecCounts[riasecCode] !== undefined) {
            riasecCounts[riasecCode] += 1;
          }
          if (domainLabel) {
            domainCounts[domainLabel] = (domainCounts[domainLabel] || 0) + 1;
          }
        }
      }

      correctAnswers = answeredCount;
      const maxTraitCount = Math.max(...Object.values(riasecCounts), 1);
      for (const [key, count] of Object.entries(riasecCounts)) {
        sectionScores[key] = Math.round(Math.min(100, 25 + (count / maxTraitCount) * 70));
      }

      const topRiasec = Object.entries(riasecCounts)
        .filter(([, count]) => count > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([trait]) => trait);

      const topDomains = Object.entries(domainCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([domain]) => domain);

      strengthTags = Array.from(new Set([...topRiasec, ...topDomains]));
      const completionRatio = answeredCount / totalQuestions;
      const focusClarity = Math.min(1, maxTraitCount / Math.max(3, totalQuestions * 0.45));
      score = Number(Math.min(99, Math.max(65, (72 + focusClarity * 24) * completionRatio)).toFixed(1));
    } else {
      const topicTotals = {};
      const topicCorrect = {};

      for (const q of questions) {
        const topic = q.sub_topic;
        topicTotals[topic] = (topicTotals[topic] || 0) + 1;
        topicCorrect[topic] = topicCorrect[topic] || 0;

        const selected = answers[String(q.id)] ?? answers[q.id];
        if (selected !== undefined && selected !== null && Number(selected) === Number(q.correct_option)) {
          correctAnswers += 1;
          topicCorrect[topic] += 1;
        }
      }

      score = Number(((correctAnswers / totalQuestions) * 100).toFixed(1));

      const labelMap = {
        Quantitative: 'Quantitative Reasoning',
        Logical: 'Logical Thinking',
        Verbal: 'Verbal Precision',
      };

      for (const [topic, total] of Object.entries(topicTotals)) {
        const pct = Math.round((topicCorrect[topic] / total) * 100);
        sectionScores[topic] = pct;
        if (pct >= 65) {
          strengthTags.push(labelMap[topic] || topic);
        }
      }

      if (strengthTags.length === 0) {
        const bestTopic = Object.entries(sectionScores).sort((a, b) => b[1] - a[1])[0];
        if (bestTopic) {
          strengthTags.push(`Developing ${labelMap[bestTopic[0]] || bestTopic[0]}`);
        }
      }
    }

    const [insertResult] = await pool.query(
      `INSERT INTO assessment_attempts
        (user_id, category, score, total_questions, correct_answers, strength_tags, section_scores, answers)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        category,
        score,
        totalQuestions,
        correctAnswers,
        JSON.stringify(strengthTags),
        JSON.stringify(sectionScores),
        JSON.stringify(answers),
      ]
    );

    const refreshed = await generateAndStoreRecommendations(userId);
    const summary = await getLatestAssessmentSummary(userId);

    return res.status(201).json({
      message: `${category.charAt(0).toUpperCase() + category.slice(1)} assessment completed and AI matches updated.`,
      attempt: {
        id: insertResult.insertId,
        category,
        score,
        total_questions: totalQuestions,
        correct_answers: correctAnswers,
        strength_tags: strengthTags,
        section_scores: sectionScores,
        taken_at: new Date().toISOString(),
      },
      summary,
      recommendations: refreshed.recommendations,
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/assessments/history
 * Returns student's complete assessment attempt history and latest per-category scores.
 */
router.get('/history', authenticateToken, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT id, category, score, total_questions, correct_answers, strength_tags, section_scores, taken_at
       FROM assessment_attempts
       WHERE user_id = ?
       ORDER BY taken_at DESC, id DESC`,
      [userId]
    );

    const history = rows.map((row) => ({
      ...row,
      score: Number(row.score),
      strength_tags: parseJsonField(row.strength_tags, []),
      section_scores: parseJsonField(row.section_scores, {}),
    }));

    const summary = await getLatestAssessmentSummary(userId);
    return res.json({ history, summary });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
