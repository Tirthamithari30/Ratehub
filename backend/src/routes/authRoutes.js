const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const {
  validateRegistrationBody,
  validateLoginBody,
  validatePasswordUpdateBody,
} = require('../validators');

// Public Auth Endpoints
router.post('/register', validateRegistrationBody, authController.register);
router.post('/login', validateLoginBody, authController.login);

// Protected Auth Endpoints
router.get('/me', authenticate, authController.getProfile);
router.patch('/password', authenticate, validatePasswordUpdateBody, authController.changePassword);
router.post('/logout', authenticate, authController.logout);

module.exports = router;
