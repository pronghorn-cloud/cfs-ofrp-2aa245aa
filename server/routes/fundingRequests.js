const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const fundingRequestController = require('../controllers/fundingRequestController');
const { authenticateToken } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');
const upload = require('../middleware/upload');

// Get all funding requests for user's shelter
router.get('/my-requests', authenticateToken, fundingRequestController.getMyRequests);

// Get all funding requests (admin)
router.get('/', authenticateToken, fundingRequestController.getAllRequests);

// Get single funding request
router.get('/:id', authenticateToken, fundingRequestController.getRequestById);

// Create funding request
router.post(
  '/',
  authenticateToken,
  [
    body('shelterId').isInt(),
    body('requestType').isIn(['initial', 'additional']),
    body('fundingAmount').isFloat({ min: 0 }),
    body('projectTitle').trim().notEmpty(),
    body('projectDescription').trim().notEmpty(),
    body('projectObjectives').trim().notEmpty(),
    body('targetPopulation').trim().notEmpty(),
    body('timelineStart').isDate(),
    body('timelineEnd').isDate(),
    body('budgetBreakdown').isObject(),
    body('expectedOutcomes').trim().notEmpty()
  ],
  handleValidationErrors,
  fundingRequestController.createRequest
);

// Update funding request
router.put(
  '/:id',
  authenticateToken,
  [
    body('requestType').optional().isIn(['initial', 'additional']),
    body('fundingAmount').optional().isFloat({ min: 0 }),
    body('timelineStart').optional().isDate(),
    body('timelineEnd').optional().isDate(),
    body('budgetBreakdown').optional().isObject()
  ],
  handleValidationErrors,
  fundingRequestController.updateRequest
);

// Submit funding request for review
router.post('/:id/submit', authenticateToken, fundingRequestController.submitRequest);

// Upload documents
router.post(
  '/:id/documents',
  authenticateToken,
  upload.array('documents', 10),
  fundingRequestController.uploadDocuments
);

// Get documents for a request
router.get('/:id/documents', authenticateToken, fundingRequestController.getDocuments);

// Delete document
router.delete('/documents/:documentId', authenticateToken, fundingRequestController.deleteDocument);

// Delete funding request
router.delete('/:id', authenticateToken, fundingRequestController.deleteRequest);

module.exports = router;
