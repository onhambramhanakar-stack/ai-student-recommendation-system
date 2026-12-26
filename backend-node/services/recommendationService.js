const axios = require('axios');
const { pool, parseJsonField } = require('../config/db');

const ML_SERVICE_URL = (process.env.ML_SERVICE_URL || 'http://127.0.0.1:5001').replace(/\/$/, '');

const SKILL_ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  ml: 'machine learning',
  dl: 'deep learning',
  ai: 'machine learning',
  sklearn: 'scikit-learn',
  'scikit learn': 'scikit-learn',
  tf: 'tensorflow',
  nodejs: 'node.js',
  node: 'node.js',
  expressjs: 'express.js',
  express: 'express.js',
  reactjs: 'react',
  'react.js': 'react',
  dsa: 'data structures & algorithms',
  'data structures': 'data structures & algorithms',
  algorithms: 'data structures & algorithms',
  mysql: 'sql',
  postgresql: 'sql',
  postgres: 'sql',
  dbms: 'sql',
  html: 'html & css',
  css: 'html & css',
  tailwind: 'html & css',
  'tailwind css': 'html & css',
  rest: 'rest apis',
  'rest api': 'rest apis',
  apis: 'rest apis',
  'web apis': 'rest apis',
  k8s: 'kubernetes',
  spark: 'apache spark',
  pyspark: 'apache spark',
  etl: 'etl pipelines',
  'ui/ux': 'ui/ux design',
  ux: 'ui/ux design',
  ui: 'ui/ux design',
  agile: 'agile & scrum',
  scrum: 'agile & scrum',
  github: 'git',
  'aws cloud': 'aws',
  'ci cd': 'ci/cd',
  cicd: 'ci/cd',
  powerbi: 'power bi',
};

function normalizeSkill(value) {
  const cleaned = String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return SKILL_ALIASES[cleaned] || cleaned;
}

function computeSkillOverlap(studentSkills, requiredSkills) {
  const normalizedStudent = new Set(
    (studentSkills || []).map(normalizeSkill).filter(Boolean)
  );
  const matched = [];
  const missing = [];

  for (const reqSkill of requiredSkills || []) {
    const reqNorm = normalizeSkill(reqSkill);
    const isMatch =
      normalizedStudent.has(reqNorm) ||
      Array.from(normalizedStudent).some((st) => {
        const shortest = Math.min(reqNorm.length, st.length);
        return shortest >= 3 && (reqNorm.includes(st) || st.includes(reqNorm));
      });
    if (isMatch) {
      matched.push(reqSkill);
    } else {
      missing.push(reqSkill);
    }
  }

  const readiness = requiredSkills.length
    ? Number(((matched.length / requiredSkills.length) * 100).toFixed(1))
    : 0;

  return { matched, missing, readiness };
}

/**
 * Fetch (or initialize) a student's career profile from MySQL.
 */
async function getOrCreateProfile(userId) {
  const [rows] = await pool.query(
    `SELECT sp.*, u.full_name, u.email, u.department, u.year_of_study, u.role
     FROM student_profiles sp
     JOIN users u ON u.id = sp.user_id
     WHERE sp.user_id = ?`,
    [userId]
  );

  if (rows.length > 0) {
    const row = rows[0];
    return {
      ...row,
      cgpa: Number(row.cgpa || 0),
      technical_skills: parseJsonField(row.technical_skills, []),
      areas_of_interest: parseJsonField(row.areas_of_interest, []),
      soft_skills: parseJsonField(row.soft_skills, []),
      preferred_subjects: parseJsonField(row.preferred_subjects, []),
      achievements: row.achievements || '',
      career_goals: row.career_goals || '',
    };
  }

  const [users] = await pool.query(
    'SELECT id, full_name, email, department, year_of_study, role FROM users WHERE id = ?',
    [userId]
  );
  if (users.length === 0) {
    throw new Error('User not found.');
  }

  const user = users[0];
  await pool.query(
    `INSERT INTO student_profiles
      (user_id, degree, branch, cgpa, technical_skills, areas_of_interest, soft_skills, preferred_subjects, achievements, career_goals)
     VALUES (?, 'B.E. / B.Tech', ?, 0.00, '[]', '[]', '[]', '[]', '', '')`,
    [userId, user.department || 'Computer Engineering']
  );

  return getOrCreateProfile(userId);
}

/**
 * Summarize latest assessment scores and strength/interest tags for a user.
 */
async function getLatestAssessmentSummary(userId) {
  const [attempts] = await pool.query(
    `SELECT id, category, score, total_questions, correct_answers, strength_tags, section_scores, taken_at
     FROM assessment_attempts
     WHERE user_id = ?
     ORDER BY taken_at DESC, id DESC`,
    [userId]
  );

  const latestByCategory = {};
  const strengthTagsSet = new Set();
  const interestTagsSet = new Set();

  for (const row of attempts) {
    const tags = parseJsonField(row.strength_tags, []);
    if (!latestByCategory[row.category]) {
      latestByCategory[row.category] = {
        ...row,
        score: Number(row.score),
        strength_tags: tags,
        section_scores: parseJsonField(row.section_scores, {}),
      };
      tags.forEach((tag) => {
        if (row.category === 'interest') {
          interestTagsSet.add(tag);
        } else {
          strengthTagsSet.add(tag);
        }
      });
    }
  }

  return {
    latestByCategory,
    completedCategories: Object.keys(latestByCategory),
    aptitude_score: latestByCategory.aptitude ? latestByCategory.aptitude.score : null,
    skill_score: latestByCategory.skill ? latestByCategory.skill.score : null,
    interest_score: latestByCategory.interest ? latestByCategory.interest.score : null,
    strength_tags: Array.from(strengthTagsSet),
    interest_tags: Array.from(interestTagsSet),
    totalAttempts: attempts.length,
  };
}

/**
 * Fallback deterministic scorer used ONLY if Python ML microservice is temporarily offline.
 */
function scoreCareersLocally(profile, assessmentSummary, careersRows) {
  const studentSkills = profile.technical_skills || [];
  const studentInterests = [
    ...(profile.areas_of_interest || []),
    ...(assessmentSummary.interest_tags || []),
  ].map((s) => String(s).toLowerCase());
  const cgpa = Number(profile.cgpa || 0);

  const scored = careersRows.map((career) => {
    const reqSkills = parseJsonField(career.required_skills, []);
    const relInterests = parseJsonField(career.related_interests, []);
    const riasec = parseJsonField(career.riasec_tags, []);
    const { matched, missing, readiness } = computeSkillOverlap(studentSkills, reqSkills);

    const skillFit = Math.min(100, readiness * 0.85 + (matched.length > 0 ? 15 : 8));
    const interestTargets = [...relInterests, ...riasec].map((t) => t.toLowerCase());
    let interestHits = 0;
    for (const target of interestTargets) {
      if (studentInterests.some((st) => st.includes(target) || target.includes(st))) {
        interestHits += 1;
      }
    }
    const interestFit = studentInterests.length
      ? Math.min(100, (interestHits / Math.max(2, interestTargets.length * 0.55)) * 100)
      : 48;

    const apt = assessmentSummary.aptitude_score ?? 62;
    const skl = assessmentSummary.skill_score ?? 60;
    const intr = assessmentSummary.interest_score ?? 65;
    const aptitudeFit = Math.min(100, 0.45 * apt + 0.4 * skl + 0.15 * intr);

    const minCgpa = Number(career.min_cgpa || 6.5);
    const academicFit =
      cgpa <= 0 ? 60 : cgpa >= minCgpa ? Math.min(98, 82 + (cgpa - minCgpa) * 7) : Math.max(45, 76 - (minCgpa - cgpa) * 14);

    const matchScore = Number(
      Math.min(
        98.5,
        Math.max(18, 0.42 * skillFit + 0.26 * interestFit + 0.2 * aptitudeFit + 0.12 * academicFit)
      ).toFixed(1)
    );

    return {
      career_id: career.id,
      slug: career.slug,
      title: career.title,
      domain: career.domain,
      description: career.description,
      match_score: matchScore,
      skill_fit: Number(skillFit.toFixed(1)),
      interest_fit: Number(interestFit.toFixed(1)),
      aptitude_fit: Number(aptitudeFit.toFixed(1)),
      academic_fit: Number(academicFit.toFixed(1)),
      tfidf_similarity: Number((skillFit * 0.85).toFixed(1)),
      avg_salary_inr: career.avg_salary_inr,
      growth_outlook: career.growth_outlook,
      min_cgpa: minCgpa,
      required_skills: reqSkills,
      matched_skills: matched,
      missing_skills: missing,
      readiness_percent: readiness,
      riasec_tags: riasec,
      rationale: matched.length
        ? `Strong alignment with your ${matched.slice(0, 3).join(', ')} skills (${skillFit.toFixed(0)}% skill fit). Focus on ${missing.slice(0, 2).join(', ') || 'advanced projects'} next.`
        : `Emerging career pathway based on your profile interests and academic foundation. Start with ${missing.slice(0, 2).join(', ')}.`,
    };
  });

  scored.sort((a, b) => b.match_score - a.match_score);
  return scored;
}

/**
 * Call Python Flask ML service (/api/ml/recommend), persist results to MySQL `recommendations`,
 * and return ranked career recommendations enriched with DB career metadata.
 */
async function generateAndStoreRecommendations(userId, overridePayload = null) {
  const profile = await getOrCreateProfile(userId);
  const assessmentSummary = await getLatestAssessmentSummary(userId);
  const [careersRows] = await pool.query('SELECT * FROM careers ORDER BY id ASC');

  const careerBySlug = new Map(careersRows.map((c) => [c.slug, c]));

  const mlPayload = overridePayload || {
    degree: profile.degree,
    branch: profile.branch,
    cgpa: profile.cgpa,
    technical_skills: profile.technical_skills,
    areas_of_interest: profile.areas_of_interest,
    soft_skills: profile.soft_skills,
    preferred_subjects: profile.preferred_subjects,
    achievements: profile.achievements,
    career_goals: profile.career_goals,
    assessments: {
      aptitude_score: assessmentSummary.aptitude_score,
      skill_score: assessmentSummary.skill_score,
      interest_score: assessmentSummary.interest_score,
      strength_tags: assessmentSummary.strength_tags,
      interest_tags: assessmentSummary.interest_tags,
    },
  };

  let recommendations = [];
  let engine = 'Scikit-learn TF-IDF + Cosine Similarity + Multi-Factor Weighted Scoring';
  let source = 'python-ml-service';

  try {
    const mlResponse = await axios.post(`${ML_SERVICE_URL}/api/ml/recommend`, mlPayload, {
      timeout: 5000,
    });
    const mlData = mlResponse.data;
    engine = mlData.engine || engine;
    recommendations = (mlData.recommendations || []).map((rec) => {
      const dbCareer = careerBySlug.get(rec.slug);
      return {
        ...rec,
        career_id: dbCareer ? dbCareer.id : null,
      };
    });
  } catch (err) {
    console.warn(`[ML Bridge] Python ML service unreachable (${err.message}); using local Node scorer.`);
    source = 'node-fallback';
    engine = 'Node Multi-Factor Weighted Scorer (Start Python ML service on port 5001 for TF-IDF)';
    recommendations = scoreCareersLocally(profile, assessmentSummary, careersRows);
  }

  // Persist recommendations to MySQL
  for (const rec of recommendations) {
    if (!rec.career_id) continue;
    await pool.query(
      `INSERT INTO recommendations
        (user_id, career_id, match_score, skill_fit, interest_fit, aptitude_fit, academic_fit, tfidf_similarity, matched_skills, missing_skills, rationale)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        match_score = VALUES(match_score),
        skill_fit = VALUES(skill_fit),
        interest_fit = VALUES(interest_fit),
        aptitude_fit = VALUES(aptitude_fit),
        academic_fit = VALUES(academic_fit),
        tfidf_similarity = VALUES(tfidf_similarity),
        matched_skills = VALUES(matched_skills),
        missing_skills = VALUES(missing_skills),
        rationale = VALUES(rationale),
        generated_at = CURRENT_TIMESTAMP`,
      [
        userId,
        rec.career_id,
        rec.match_score,
        rec.skill_fit,
        rec.interest_fit,
        rec.aptitude_fit,
        rec.academic_fit || 0,
        rec.tfidf_similarity || 0,
        JSON.stringify(rec.matched_skills || []),
        JSON.stringify(rec.missing_skills || []),
        rec.rationale || '',
      ]
    );
  }

  return {
    engine,
    source,
    recommendations,
    profile,
    assessmentSummary,
  };
}

/**
 * Load cached recommendations joined with careers table; refresh via ML service if empty.
 */
async function getUserRecommendations(userId, forceRefresh = false) {
  if (forceRefresh) {
    return generateAndStoreRecommendations(userId);
  }

  const [rows] = await pool.query(
    `SELECT r.*, c.slug, c.title, c.domain, c.description, c.required_skills,
            c.riasec_tags, c.avg_salary_inr, c.growth_outlook, c.min_cgpa
     FROM recommendations r
     JOIN careers c ON c.id = r.career_id
     WHERE r.user_id = ?
     ORDER BY r.match_score DESC, r.skill_fit DESC`,
    [userId]
  );

  if (rows.length < 5) {
    return generateAndStoreRecommendations(userId);
  }

  const recommendations = rows.map((row) => {
    const reqSkills = parseJsonField(row.required_skills, []);
    const matched = parseJsonField(row.matched_skills, []);
    const missing = parseJsonField(row.missing_skills, []);
    const readiness = reqSkills.length
      ? Number(((matched.length / reqSkills.length) * 100).toFixed(1))
      : 0;
    return {
      career_id: row.career_id,
      slug: row.slug,
      title: row.title,
      domain: row.domain,
      description: row.description,
      match_score: Number(row.match_score),
      skill_fit: Number(row.skill_fit),
      interest_fit: Number(row.interest_fit),
      aptitude_fit: Number(row.aptitude_fit),
      academic_fit: Number(row.academic_fit || 0),
      tfidf_similarity: Number(row.tfidf_similarity || 0),
      avg_salary_inr: row.avg_salary_inr,
      growth_outlook: row.growth_outlook,
      min_cgpa: Number(row.min_cgpa || 6.5),
      required_skills: reqSkills,
      matched_skills: matched,
      missing_skills: missing,
      readiness_percent: readiness,
      riasec_tags: parseJsonField(row.riasec_tags, []),
      rationale: row.rationale || '',
      generated_at: row.generated_at,
    };
  });

  return {
    engine: 'Scikit-learn TF-IDF + Cosine Similarity + Multi-Factor Weighted Scoring',
    source: 'mysql-cache',
    recommendations,
  };
}

module.exports = {
  ML_SERVICE_URL,
  normalizeSkill,
  computeSkillOverlap,
  getOrCreateProfile,
  getLatestAssessmentSummary,
  generateAndStoreRecommendations,
  getUserRecommendations,
};
