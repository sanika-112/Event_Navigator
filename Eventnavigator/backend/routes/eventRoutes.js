const express = require('express');
const router = express.Router();
const {
  getApprovedEvents,
  getFeaturedEvents,
  getEventBySlugOrId,
  createEvent,
  updateEvent,
  deleteEvent,
  getOrganizerEvents,
} = require('../controllers/eventController');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// Public routes
router.get('/', getApprovedEvents);
router.get('/featured', getFeaturedEvents);

// Organizer routes (placed before /:identifier to avoid collision)
router.get('/organizer/my-events', authenticate, authorize('organizer', 'admin'), getOrganizerEvents);

// Detail route with optional auth (to know if logged-in student is registered)
router.get('/:identifier', optionalAuth, getEventBySlugOrId);

// Creation, update and deletion
router.post('/', authenticate, authorize('organizer', 'admin'), createEvent);
router.put('/:id', authenticate, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', authenticate, authorize('organizer', 'admin'), deleteEvent);

module.exports = router;
