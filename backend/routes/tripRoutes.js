const express = require('express');
const router = express.Router();
const { generateTrip } = require('../controllers/generateTripController');

router.post('/', generateTrip);

module.exports = router;
