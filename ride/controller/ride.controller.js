const rideService = require('../service/ride.service');
const { publishToQueue } = require('../service/rabbit');
const axios = require('axios');
const rideModel = require('../models/ride.model');

module.exports.createRide = async (req, res) => {
    try {
        const { pickup, destination, vehicleType } = req.body;
        const ride = await rideService.createRide({ user: req.user._id, pickup, destination, vehicleType });
        res.status(201).json(ride);

        const pickupCoordinates = await axios.get(`http://localhost:3004/maps/get-coordinates?address=${encodeURIComponent(pickup)}`);
        const { ltd, lng } = pickupCoordinates.data;
        const captainsInRadius = await axios.get(`http://localhost:3004/maps/get-captains-in-radius?ltd=${ltd}&lng=${lng}&radius=2`);
        
        const rideWithUser = await rideModel.findOne({ _id: ride._id }).populate('user');
        const targetIds = captainsInRadius.data.map(c => c._id);
        
        publishToQueue("new-ride", JSON.stringify({ targetIds, event: 'new-ride', data: rideWithUser }));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports.getFare = async (req, res) => {
    try {
        const { pickup, destination } = req.query;
        const fare = await rideService.getFare(pickup, destination);
        res.status(200).json(fare);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

module.exports.confirmRide = async (req, res) => {
    try {
        const { rideId } = req.body;
        const ride = await rideService.confirmRide({ rideId, captain: req.captain });
        publishToQueue("ride-confirmed", JSON.stringify({ targetId: ride.user._id, event: 'ride-confirmed', data: ride }));
        res.status(200).json(ride);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

module.exports.startRide = async (req, res) => {
    try {
        const { rideId, otp } = req.query;
        const ride = await rideService.startRide({ rideId, otp, captain: req.captain });
        publishToQueue("ride-started", JSON.stringify({ targetId: ride.user._id, event: 'ride-started', data: ride }));
        res.status(200).json(ride);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

module.exports.endRide = async (req, res) => {
    try {
        const { rideId } = req.body;
        const ride = await rideService.endRide({ rideId, captain: req.captain });
        publishToQueue("ride-ended", JSON.stringify({ targetId: ride.user._id, event: 'ride-ended', data: ride }));
        res.status(200).json(ride);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}