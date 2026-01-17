// routes/hotels.js
const express = require('express');
const router = express.Router();
const { searchHotels } = require('../controllers/hotelsController'); // ✅ Make sure filename is exactly "hotelsController.js"

// POST /api/hotels/search
router.post('/search', searchHotels);

module.exports = router;
