require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');

const { pool } = require('./config/db');
const { authenticateToken } = require('./middleware/auth');
const {
  ML_SERVICE_URL,
  generateAndStoreRecommendations,
} = require('./services/recommendationService');

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const skillGapRoutes = require('./routes/skillGapRoutes');
const courseRoutes = require('./routes/courseRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const adminRoutes = require('./routes/adminRoutes');
const agentRoutes = require('./routes/agentRoutes');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN
      ? process.env.FRONTEND_ORIGIN.split(',').map((o) => o.trim())
      : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

/**
 * Health check verifying Express API, MySQL connection, and Python ML service.
 */
app.get('/api/health', async (req, res) => {
  let dbStatus = 'disconnected';
  let mlStatus = 'offline';

  try {
    await pool.query('SELECT 1');
    dbStatus = 'connected';
  } catch (err) {
    dbStatus = `error: ${err.code || err.message}`;
  }

  try {
    const mlRes = await axios.get(`${ML_SERVICE_URL}/health`, { timeout: 2000 });
    mlStatus = mlRes.data?.status === 'ok' ? 'connected' : 'degraded';
  } catch {
    mlStatus = 'offline';
  }

  return res.json({
    status: 'ok',
    service: 'ai-career-backend-node',
    database: dbStatus,
    ml_service: mlStatus,
    timestamp: new Date().toISOString(),
  });
});

// Mount Module API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/skill-gap', skillGapRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/agent', agentRoutes);

/**
 * Direct Node-to-Python ML Bridge route: POST /api/ml/recommend
 * Calls the Python Scikit-learn ML API (/api/ml/recommend) via Node.js and saves results.
 */
app.post('/api/ml/recommend', authenticateToken, async (req, res, next) => {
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

// 404 handler for unknown API endpoints
app.use('/api/*', (req, res) => {
  return res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('[Backend Error]', err);
  const status = err.status || 500;
  return res.status(status).json({
    error: err.message || 'Internal server error.',
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[Backend Node] API server listening on http://localhost:${PORT}`);
    console.log(`[Backend Node] Connected ML service endpoint: ${ML_SERVICE_URL}`);
  });
}

module.exports = app;
