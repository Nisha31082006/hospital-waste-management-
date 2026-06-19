const express = require('express');
const router = express.Router();
const { getAllBins, getBinById, createBin, updateBin, deleteBin, assignStaff } = require('../controllers/binController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);
router.get('/', getAllBins);
router.get('/:id', getBinById);
router.post('/', createBin);
router.put('/:id', updateBin);
router.delete('/:id', deleteBin);
router.post('/:id/assign', assignStaff);

module.exports = router;
