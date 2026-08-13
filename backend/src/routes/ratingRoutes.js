const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { authenticate } = require('../middleware/auth');

// Get all ratings submitted by current logged-in user
router.get('/my-ratings', authenticate, ratingController.getUserRatings);

module.exports = router;
