const axios = require("axios");

let amadeusToken = null;

// 🔑 Fetch access token from Amadeus
async function getAmadeusToken() {
  const response = await axios.post(
    "https://test.api.amadeus.com/v1/security/oauth2/token",
    new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.AMADEUS_CLIENT_ID,
      client_secret: process.env.AMADEUS_CLIENT_SECRET,
    })
  );
  amadeusToken = response.data.access_token;
  return amadeusToken;
}

exports.searchHotels = async (req, res) => {
  const { destination, checkin, checkout } = req.body;

  if (!destination || !checkin || !checkout) {
    return res
      .status(400)
      .json({ error: "destination, checkin, and checkout required" });
  }

  try {
    // 1️⃣ Get access token
    if (!amadeusToken) {
      amadeusToken = await getAmadeusToken();
      if (!amadeusToken) {
        return res.status(500).json({ error: "Failed to authenticate with Amadeus API" });
      }
    }

    // 2️⃣ Find city IATA code (e.g., PAR for Paris)
    // Try multiple search strategies for better city matching
    const searchKeywords = [
      destination.trim(),
      destination.split(',')[0].trim(), // Remove country/state if provided
      destination.split(' ')[0].trim(),  // First word only
    ];

    let cityCode = null;
    let cityData = null;

    for (const keyword of searchKeywords) {
      try {
        const cityResp = await axios.get(
          "https://test.api.amadeus.com/v1/reference-data/locations",
          {
            params: { 
              keyword: keyword,
              subType: "CITY",
              view: "LIGHT"
            },
            headers: { Authorization: `Bearer ${amadeusToken}` },
          }
        );

        const cities = cityResp.data?.data || [];
        
        // Try to find exact match first
        const exactMatch = cities.find(city => 
          city.name?.toLowerCase() === keyword.toLowerCase() ||
          city.iataCode?.toLowerCase() === keyword.toLowerCase()
        );
        
        if (exactMatch?.iataCode) {
          cityCode = exactMatch.iataCode;
          cityData = exactMatch;
          break;
        }
        
        // If no exact match, use first result
        if (cities.length > 0 && cities[0].iataCode) {
          cityCode = cities[0].iataCode;
          cityData = cities[0];
          break;
        }
      } catch (searchErr) {
        console.log(`Search attempt failed for "${keyword}":`, searchErr.message);
        continue;
      }
    }

    if (!cityCode) {
      console.error("City search failed for:", destination);
      console.error("Available search keywords tried:", searchKeywords);
      return res.status(404).json({ 
        error: `City "${destination}" not found. Please try using the city name (e.g., "Paris", "New York", "London") or the city's IATA code.` 
      });
    }
    
    console.log("✅ City found:", cityCode, "for:", destination);

    // 3️⃣ Find hotels by city (to get hotel IDs)
    const hotelsResp = await axios.get(
      "https://test.api.amadeus.com/v1/reference-data/locations/hotels/by-city",
      {
        params: { cityCode },
        headers: { Authorization: `Bearer ${amadeusToken}` },
      }
    );

    const hotels = hotelsResp.data?.data || [];
    if (hotels.length === 0) {
      return res.status(404).json({ error: "No hotels found in this city" });
    }

    const hotelIds = hotels.slice(0, 10).map((h) => h.hotelId).join(",");

    // 4️⃣ Get hotel offers for those IDs
    const offersResp = await axios.get(
      "https://test.api.amadeus.com/v3/shopping/hotel-offers",
      {
        params: {
          hotelIds,
          checkInDate: checkin,
          checkOutDate: checkout,
          adults: 2,
        },
        headers: { Authorization: `Bearer ${amadeusToken}` },
      }
    );

    const offers = offersResp.data?.data || [];

    // 5️⃣ Merge hotel details (address + name)
    const merged = offers.map((offer) => {
      const hotelInfo = hotels.find(
        (h) => h.hotelId === offer.hotel?.hotelId
      );
      return {
        ...offer,
        hotel: {
          ...offer.hotel,
          name: hotelInfo?.name || offer.hotel?.name,
          address: hotelInfo?.address || offer.hotel?.address,
          geoCode: hotelInfo?.geoCode || offer.hotel?.geoCode,
        },
      };
    });

    res.json({ data: merged });
  } catch (err) {
    console.error("🔥 Amadeus Hotel Search Error:", err.response?.data || err.message);
    console.error("Full error:", JSON.stringify(err.response?.data || err, null, 2));

    // If token expired → refresh automatically
    if (err.response?.status === 401) {
      amadeusToken = null;
      return res.status(401).json({
        error: "Authentication failed. Please try again.",
        details: "Amadeus API token expired"
      });
    }

    // Handle specific API errors
    if (err.response?.data?.errors) {
      const apiError = err.response.data.errors[0];
      return res.status(err.response.status || 500).json({
        error: apiError.detail || "Hotel search failed",
        details: apiError.title || err.message
      });
    }

    res.status(500).json({
      error: "Hotel search failed",
      details: err.message || "Internal server error"
    });
  }
};
