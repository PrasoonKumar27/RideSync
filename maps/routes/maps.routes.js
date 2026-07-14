const express = require('express');
const router = express.Router();
const mapController = require('../controllers/map.controller');
const { query } = require('express-validator');

// Note: Authentication is handled by gateway or bypassed here since it's an internal-like service
// Or we can just leave it open for now, since it's a quick port
router.get('/get-coordinates',
    query('address').isString().isLength({ min: 3 }),
    mapController.getCoordinates
);

router.get('/get-distance-time',
    query('origin').isString().isLength({ min: 3 }),
    query('destination').isString().isLength({ min: 3 }),
    mapController.getDistanceTime
)

router.get('/get-suggestions',
    query('input').isString().isLength({ min: 3 }),
    mapController.getAutoCompleteSuggestions
)

router.get('/get-captains-in-radius',
    query('ltd').isNumeric(),
    query('lng').isNumeric(),
    query('radius').isNumeric(),
    mapController.getCaptainsInTheRadius
)

module.exports = router;
