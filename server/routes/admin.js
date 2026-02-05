const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

// All admin routes require admin or reviewer role
router.use(authenticateToken);
router.use(authorizeRole('admin', 'reviewer'));

// Dashboard statistics
router.get('/dashboard', adminController.getDashboardStats);

// Review funding request
router.put(
  '/funding-requests/:id/review',
  [
    body('status').isIn(['under_review', 'approved', 'rejected', 'revision_requested']),
    body('reviewerNotes').optional().trim()
  ],
  handleValidationErrors,
  adminController.reviewFundingRequest
);

// Verify shelter
router.put('/shelters/:id/verify', adminController.verifyShelter);

// Get all users (admin only)
router.get('/users', authorizeRole('admin'), adminController.getAllUsers);

// Update user role (admin only)
router.put(
  '/users/:id/role',
  authorizeRole('admin'),
  [
    body('role').isIn(['user', 'admin', 'reviewer'])
  ],
  handleValidationErrors,
  adminController.updateUserRole
);

// Deactivate/activate user (admin only)
router.put('/users/:id/status', authorizeRole('admin'), adminController.toggleUserStatus);

module.exports = router;
