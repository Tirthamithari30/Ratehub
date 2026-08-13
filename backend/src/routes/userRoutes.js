const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');
const { validateCreateUserBody } = require('../validators');

// All user management routes require admin privileges
router.use(authenticate);

// Get available store owners (Admin only)
router.get('/store-owners', authorize(['admin']), userController.getStoreOwners);

// Get all users (Admin only)
router.get('/', authorize(['admin']), userController.getAllUsers);

// Create user (Admin only)
router.post('/', authorize(['admin']), validateCreateUserBody, userController.createUser);

// Get single user details (Admin only)
router.get('/:id', authorize(['admin']), userController.getUserById);

module.exports = router;
