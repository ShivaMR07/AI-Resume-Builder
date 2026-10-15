const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./authRoutes');
const resumeRoutes = require('./resumeRoutes');
const aiRoutes = require('./aiRoutes');
const { templates } = require('../config/constants');

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    status: mongoose.connection.readyState === 1 ? 'healthy' : 'unavailable',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    version: '1.2.0',
    capabilities: {
      aiEngine: true,
      atsScorer: true,
      templates: templates.length,
    },
  });
});

router.get('/templates', (_req, res) => {
  res.json({ templates });
});

router.use('/auth', authRoutes);
router.use('/resumes', resumeRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
