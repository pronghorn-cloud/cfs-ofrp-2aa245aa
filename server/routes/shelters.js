const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const shelterController = require('../controllers/shelterController');
const { authenticateToken } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/validation');

// Get all shelters (for admin)
router.get('/', authenticateToken, shelterController.getAllShelters);

// Get user's shelter
router.get('/my-shelter', authenticateToken, shelterController.getMyShelter);

// Get shelter by ID
router.get('/:id', authenticateToken, shelterController.getShelterById);

// Create shelter
router.post(
  '/',
  authenticateToken,
  [
    body('organizationName').trim().notEmpty(),
    body('organizationType').isIn(['existing', 'new']),
    body('addressStreet').trim().notEmpty(),
    body('addressCity').trim().notEmpty(),
    body('addressProvince').trim().notEmpty(),
    body('addressPostalCode').trim().notEmpty(),
    body('phone').trim().notEmpty(),
    body('email').isEmail(),
    body('contactPerson').trim().notEmpty(),
    body('contactPhone').trim().notEmpty(),
    body('contactEmail').isEmail()
  ],
  handleValidationErrors,
  shelterController.createShelter
);

// Update shelter
router.put(
  '/:id',
  authenticateToken,
  [
    body('organizationName').optional().trim().notEmpty(),
    body('organizationType').optional().isIn(['existing', 'new']),
    body('email').optional().isEmail(),
    body('contactEmail').optional().isEmail()
  ],
  handleValidationErrors,
  shelterController.updateShelter
);

// Delete shelter
router.delete('/:id', authenticateToken, shelterController.deleteShelter);

module.exports = router;
