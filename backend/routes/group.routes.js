const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  createGroup,
  getUserGroups,
  addMember,
  removeMember
} = require('../controllers/group.controller');

router.use(protect);

router.post('/create', createGroup);
router.get('/user', getUserGroups);
router.put('/add-member', addMember);
router.put('/remove-member', removeMember);

module.exports = router;