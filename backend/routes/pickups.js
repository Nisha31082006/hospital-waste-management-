const express = require('express');
const router = express.Router();
const { getAllPickups, createPickup } = require('../controllers/pickupController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);
router.get('/', getAllPickups);
router.post('/', createPickup);

module.exports = router;
