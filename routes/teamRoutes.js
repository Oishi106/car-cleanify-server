const express = require('express');
const router = express.Router();
const {
  getTeamMembers,
  getAdminTeamMembers,
  getTeamMember,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} = require('../controllers/teamController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin/all', protect, adminOnly, getAdminTeamMembers);

router.route('/')
  .get(getTeamMembers)
  .post(protect, adminOnly, createTeamMember);

router.get('/:slug', getTeamMember);

router.route('/:id')
  .put(protect, adminOnly, updateTeamMember)
  .delete(protect, adminOnly, deleteTeamMember);

module.exports = router;
