const express = require('express');
const router = express.Router();
const { getAllStaff, getStaffById, createStaff, updateStaff, deleteStaff, markBinCleaned, assignBin } = require('../controllers/staffController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);
router.get('/', getAllStaff);
router.get('/:id', getStaffById);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.delete('/:id', deleteStaff);
router.post('/:id/clean', markBinCleaned);
router.post('/:id/assign-bin', assignBin);

module.exports = router;
