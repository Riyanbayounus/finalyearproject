const express = require("express");
const router = express.Router();
const { generateTrip } = require("../controllers/generateTripController");

// 🧭 POST /api/trips → Generate AI-based trip plan with Amadeus data
router.post("/", generateTrip);

module.exports = router;
