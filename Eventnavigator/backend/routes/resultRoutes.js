const express = require('express');
const router = express.Router();
const {
  getEventResult,
  publishOrUpdateResult,
} = require('../controllers/resultController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// Public route to view event results
router.get('/event/:eventId', getEventResult);

// Organizer or Admin route to publish results
router.post('/event/:eventId', authenticate, authorize('organizer', 'admin'), publishOrUpdateResult);

module.exports = router;
