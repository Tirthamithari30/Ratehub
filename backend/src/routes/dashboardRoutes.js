const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/roles');

// Admin Dashboard endpoint
router.get('/admin', authenticate, authorize(['admin']), dashboardController.getAdminDashboard);

// Store Owner Dashboard endpoint
router.get('/owner', authenticate, authorize(['owner']), dashboardController.getStoreOwnerDashboard);

module.exports = router;
