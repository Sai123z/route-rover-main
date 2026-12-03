const express = require('express');
const router = express.Router();
const TrainController = require('../controllers/train.controller');

// Get all trains (with optional query parameters)
router.get('/', TrainController.searchTrains);

// Get all trains (for initial page load)
router.get('/all', TrainController.getAllTrains);

// Track a specific train by number (original)
router.get('/track/:trainNumber', TrainController.trackTrain);

// Real-time train tracking with live updates
router.get('/realtime/:trainNumber', TrainController.trackTrainRealtime);

// Add new train (admin only)
router.post('/add', TrainController.addTrain);

// Update train (admin only)
router.put('/update/:trainNumber', TrainController.updateTrain);

// Delete train (admin only)
router.delete('/delete/:trainNumber', TrainController.deleteTrain);

module.exports = router;
