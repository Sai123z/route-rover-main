const express = require('express');
const router = express.Router();
const AIController = require('../controllers/ai.controller');

// AI-powered train location guidance
router.get('/location-guidance', AIController.getTrainLocationGuidance);

// AI journey insights and recommendations
router.get('/journey-insights', AIController.getJourneyInsights);

// Real-time AI notifications
router.get('/notifications', AIController.getRealtimeNotifications);

module.exports = router;