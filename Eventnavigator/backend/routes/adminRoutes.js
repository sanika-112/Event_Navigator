const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAllEventsAdmin,
  reviewEvent,
  getAllUsers,
  toggleUserStatus,
  getAllRegistrationsAdmin,
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

router.get('/stats', getDashboardStats);
router.get('/events', getAllEventsAdmin);
router.put('/events/:eventId/review', reviewEvent);
router.get('/users', getAllUsers);
router.put('/users/:userId/toggle-status', toggleUserStatus);
router.get('/registrations', getAllRegistrationsAdmin);

module.exports = router;
