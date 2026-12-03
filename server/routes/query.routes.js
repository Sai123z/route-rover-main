const express = require('express');
const router = express.Router();
const QueryController = require('../controllers/query.controller');
const adminAuth = require('../middleware/adminAuth');

// Submit query (public - users can submit)
router.post('/submit', QueryController.submitQuery);

// Get all queries (admin only)
router.get('/all', adminAuth, QueryController.getAllQueries);

// Update query (admin only)
router.put('/:id', adminAuth, QueryController.updateQuery);

module.exports = router;

