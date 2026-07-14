const mapService = require('../services/maps.service');
const { validationResult } = require('express-validator');
const axios = require('axios');

module.exports.getCoordinates = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { address } = req.query;

    try {
        const coordinates = await mapService.getAddressCoordinate(address);
        res.status(200).json(coordinates);
    } catch (error) {
        res.status(404).json({ message: 'Coordinates not found' });
    }
}

module.exports.getDistanceTime = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { origin, destination } = req.query;
        const distanceTime = await mapService.getDistanceTime(origin, destination);
        res.status(200).json(distanceTime);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports.getAutoCompleteSuggestions = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { input } = req.query;
        const suggestions = await mapService.getAutoCompleteSuggestions(input);
        res.status(200).json(suggestions);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports.getCaptainsInTheRadius = async (req, res) => {
    try {
        const { ltd, lng, radius } = req.query;
        // In a true microservices setup, maps shouldn't directly touch captain DB, but it can via API.
        // Wait, for speed, I can just make a direct query if we copy captain.model.js, or just fetch via API.
        // Actually, let's just make an HTTP call to Captain microservice, or just copy captain model here.
        // Since we already copied models to ride, let's just copy captain.model.js to maps and use it directly.
        // That is easier.
        const captains = await mapService.getCaptainsInTheRadius(ltd, lng, radius);
        res.status(200).json(captains);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}
