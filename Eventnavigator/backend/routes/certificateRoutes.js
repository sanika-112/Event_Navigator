const express = require('express');
const router = express.Router();
const {
  getStudentCertificates,
  verifyCertificate,
  issueCertificatesForEvent,
} = require('../controllers/certificateController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// Public certificate verification
router.get('/verify/:code', verifyCertificate);

// Student view certificates
router.get('/my', authenticate, authorize('student'), getStudentCertificates);

// Issue certificates (Organizer or Admin)
router.post('/issue/event/:eventId', authenticate, authorize('organizer', 'admin'), issueCertificatesForEvent);

module.exports = router;
