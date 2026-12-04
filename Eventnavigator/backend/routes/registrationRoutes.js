const express = require('express');
const router = express.Router();
const {
  registerForEvent,
  cancelRegistration,
  getStudentRegistrations,
  getEventParticipants,
  exportParticipantsCSV,
  updateAttendanceStatus,
} = require('../controllers/registrationController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// Student registration actions
router.post('/register', authenticate, authorize('student'), registerForEvent);
router.put('/cancel/:registrationId', authenticate, authorize('student'), cancelRegistration);
router.get('/my-registrations', authenticate, authorize('student'), getStudentRegistrations);

// Organizer / Admin management actions
router.get('/event/:eventId/participants', authenticate, authorize('organizer', 'admin'), getEventParticipants);
router.get('/event/:eventId/export', authenticate, authorize('organizer', 'admin'), exportParticipantsCSV);
router.put('/:registrationId/attendance', authenticate, authorize('organizer', 'admin'), updateAttendanceStatus);

module.exports = router;
