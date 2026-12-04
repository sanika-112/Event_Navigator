const express = require('express');
const router = express.Router();
const {
  getAllInstitutions,
  getInstitutionById,
  createInstitution,
  updateInstitution,
  deleteInstitution,
} = require('../controllers/institutionController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.get('/', getAllInstitutions);
router.get('/:id', getInstitutionById);
router.post('/', authenticate, authorize('admin'), createInstitution);
router.put('/:id', authenticate, authorize('admin'), updateInstitution);
router.delete('/:id', authenticate, authorize('admin'), deleteInstitution);

module.exports = router;
