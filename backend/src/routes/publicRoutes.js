const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

// Dynamic platform statistics for the public landing page
router.get('/stats', dashboardController.getPublicLandingStats);

module.exports = router;
