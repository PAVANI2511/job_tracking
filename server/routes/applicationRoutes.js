const express = require('express');
const { body } = require('express-validator');
const {
  getApplications,
  getApplicationStats,
  getApplicationById,
  createApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { STATUS_OPTIONS, JOB_TYPES } = require('../models/Application');

const router = express.Router();

const isOptionalHttpUrl = (value) => {
  if (!value || value.trim() === '') return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    throw new Error('Job URL must be a valid URL starting with http:// or https://');
  }
};

const createValidation = [
  body('company')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('position')
    .trim()
    .notEmpty()
    .withMessage('Job position is required')
    .isLength({ max: 120 })
    .withMessage('Job position cannot exceed 120 characters'),
  body('status')
    .optional()
    .isIn(STATUS_OPTIONS)
    .withMessage(`Status must be one of: ${STATUS_OPTIONS.join(', ')}`),
  body('appliedDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Applied date must be a valid date'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Notes cannot exceed 5000 characters'),
  body('jobUrl')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Job URL cannot exceed 500 characters')
    .custom(isOptionalHttpUrl),
];

const updateValidation = [
  body('company')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Company name cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Company name cannot exceed 120 characters'),
  body('position')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Job position cannot be empty')
    .isLength({ max: 120 })
    .withMessage('Job position cannot exceed 120 characters'),
  body('status')
    .optional()
    .isIn(STATUS_OPTIONS)
    .withMessage(`Status must be one of: ${STATUS_OPTIONS.join(', ')}`),
  body('appliedDate')
    .optional()
    .isISO8601()
    .withMessage('Applied date must be a valid date'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 120 })
    .withMessage('Location cannot exceed 120 characters'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Notes cannot exceed 5000 characters'),
  body('jobUrl')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Job URL cannot exceed 500 characters')
    .custom(isOptionalHttpUrl),
];

// All application routes require JWT authentication
router.use(protect);

// Keep /stats before /:id so Express doesn't capture "stats" as an ObjectId param
router.get('/stats', getApplicationStats);

router.route('/').get(getApplications).post(createValidation, createApplication);

router
  .route('/:id')
  .get(getApplicationById)
  .put(updateValidation, updateApplication)
  .delete(deleteApplication);

module.exports = router;
