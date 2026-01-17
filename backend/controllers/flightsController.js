const amadeus = require('../utils/amadeusClient');

exports.searchFlights = async (req, res) => {
  try {
    const { origin, destination, departureDate, adults = 1 } = req.body;

    // Validate inputs
    if (!origin || !destination || !departureDate) {
      return res.status(400).json({ error: "origin, destination, and departureDate are required" });
    }

    // Fetch flights from Amadeus API
    const result = await amadeus.shopping.flightOffersSearch.get({
      originLocationCode: origin,
      destinationLocationCode: destination,
      departureDate,
      adults: String(adults),
      max: 10
    });

    // Handle empty result set gracefully
    if (!result.data || result.data.length === 0) {
      return res.status(200).json({ data: [], message: "No flights available for this route." });
    }

    // Success
    return res.status(200).json({ data: result.data });

  } catch (err) {
    console.error("❌ Amadeus API Error:", err);
    console.error("Error details:", JSON.stringify(err, null, 2));

    // Check if it's an authentication error
    if (err.response?.status === 401 || err.code === 'AUTHENTICATION_FAILED') {
      return res.status(500).json({
        error: "Amadeus API authentication failed. Please check your API credentials.",
        details: "Invalid AMADEUS_CLIENT_ID or AMADEUS_CLIENT_SECRET"
      });
    }

    // Friendly error response for frontend
    return res.status(500).json({
      error: "Unable to fetch flights at the moment.",
      details: err.message || err.description || err.response?.data?.errors?.[0]?.detail || "Internal server error"
    });
  }
};
