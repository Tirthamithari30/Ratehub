const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const ratingController = require('../controllers/ratingController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { validateCreateStoreBody, validateRatingBody } = require('../validators');

// Public/User accessible store browsing (optionalAuth to attach current user's rating if logged in)
router.get('/', optionalAuth, storeController.getAllStores);
router.get('/:id', optionalAuth, storeController.getStoreById);

// Ratings for a specific store
router.get('/:storeId/ratings', optionalAuth, ratingController.getStoreRatings);

// Submit / modify rating (Authenticated normal user / admin / owner)
router.post('/:storeId/ratings', authenticate, validateRatingBody, ratingController.submitOrUpdateRating);
router.put('/:storeId/ratings', authenticate, validateRatingBody, ratingController.submitOrUpdateRating);
router.delete('/:storeId/ratings', authenticate, ratingController.deleteRating);

// Admin-only store mutations
router.post('/', authenticate, authorize(['admin']), validateCreateStoreBody, storeController.createStore);
router.delete('/:id', authenticate, authorize(['admin']), storeController.deleteStore);

module.exports = router;
