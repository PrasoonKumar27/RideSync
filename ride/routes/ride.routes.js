const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const rideController = require('../controller/ride.controller');

router.post('/create', authMiddleware.userAuth, rideController.createRide);
router.get('/get-fare', authMiddleware.userAuth, rideController.getFare);
router.post('/confirm', authMiddleware.captainAuth, rideController.confirmRide);
router.get('/start-ride', authMiddleware.captainAuth, rideController.startRide);
router.post('/end-ride', authMiddleware.captainAuth, rideController.endRide);

module.exports = router;