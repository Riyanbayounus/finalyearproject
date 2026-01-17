require("dotenv").config();
const axios = require("axios");
const Trip = require("../models/Trip");
const { GoogleGenerativeAI } = require("@google/generative-ai");

// ✅ 1. Initialize Gemini 2.0 (The stable 2026 version)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const AMADEUS_CLIENT_ID = process.env.AMADEUS_CLIENT_ID;
const AMADEUS_CLIENT_SECRET = process.env.AMADEUS_CLIENT_SECRET;

let amadeusToken = null;

// ✅ 2. Get Amadeus token
async function getAmadeusToken() {
  if (amadeusToken) return amadeusToken;
  try {
    const response = await axios.post(
      "https://test.api.amadeus.com/v1/security/oauth2/token",
      new URLSearchParams({
        grant_type: "client_credentials",
        client_id: AMADEUS_CLIENT_ID,
        client_secret: AMADEUS_CLIENT_SECRET,
      })
    );
    amadeusToken = response.data.access_token;
    return amadeusToken;
  } catch (err) {
    console.error("❌ Amadeus Auth Error:", err.response?.data || err.message);
    return null;
  }
}

// ✅ 3. FIXED: Gemini Call (Uses 2.0-flash to avoid 404)
async function callGemini(prompt) {
  try {
    // We use gemini-2.0-flash which is the current GA model in 2026
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json", // Forces JSON output
        temperature: 0.7,
      },
    });

    const response = await result.response;
    const text = response.text();
    // Cleans potential markdown formatting
    return text.replace(/```json|```/g, "").trim();
  } catch (error) {
    console.error("❌ Gemini API Error:", error.message);
    throw error;
  }
}

// ✅ 4. Amadeus Data Fetching (Hotels & Flights)
async function getAmadeusData(origin, destination, date) {
  const token = await getAmadeusToken();
  if (!token) return { hotels: [], flights: [] };

  try {
    // Get City IATA Code
    const city = destination.split(",")[0].trim();
    const cityResp = await axios.get("https://test.api.amadeus.com/v1/reference-data/locations", {
      params: { keyword: city, subType: "CITY" },
      headers: { Authorization: `Bearer ${token}` },
    });
    const destCode = cityResp.data.data?.[0]?.iataCode;
    if (!destCode) return { hotels: [], flights: [] };

    // Fetch Flights and Hotels in parallel
    const [flightsResp, hotelsResp] = await Promise.all([
      axios.get("https://test.api.amadeus.com/v2/shopping/flight-offers", {
        params: { originLocationCode: origin, destinationLocationCode: destCode, departureDate: date, adults: 1, currencyCode: "USD" },
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => ({ data: { data: [] } })),
      axios.get("https://test.api.amadeus.com/v1/reference-data/locations/hotels/by-city", {
        params: { cityCode: destCode },
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => ({ data: { data: [] } }))
    ]);

    return {
      flights: flightsResp.data.data?.slice(0, 3) || [],
      hotels: hotelsResp.data.data?.slice(0, 3) || []
    };
  } catch (err) {
    return { hotels: [], flights: [] };
  }
}

// ✅ 5. Main Controller Logic
exports.generateTrip = async (req, res) => {
  try {
    const { destination, days, budget, preferences, origin, checkin } = req.body;

    if (!destination || !days) {
      return res.status(400).json({ error: "Destination and days are required." });
    }

    const today = new Date().toISOString().split("T")[0];
    const travelDate = checkin || today;
    const originCode = origin || "JFK";

    // Strict prompt to ensure AI doesn't send conversational text
    const prompt = `
      Generate a travel itinerary for ${days} days in ${destination}.
      Budget Level: ${budget}.
      Return ONLY a JSON object:
      {
        "overview": "Summary of the trip",
        "days": [{"day": 1, "activities": ["Activity 1", "Activity 2"]}],
        "suggestions": ["Tip 1", "Tip 2"]
      }
    `;

    // 1. Get Itinerary from Gemini
    const geminiJsonString = await callGemini(prompt);
    const itinerary = JSON.parse(geminiJsonString);

    // 2. Get Live Prices from Amadeus
    const { flights, hotels } = await getAmadeusData(originCode, destination, travelDate);

    // 3. Calculate Total Spent (Fixes the "0" budget issue)
    const flightCost = parseFloat(flights[0]?.price?.total || 0);
    const hotelEstimate = hotels.length > 0 ? (days * 150) : 0; // Fallback estimate if hotel price missing
    const totalSpent = flightCost + hotelEstimate;

    // 4. Save to Database
    const newTrip = new Trip({
      userInput: { destination, days, budget, preferences, origin: originCode },
      generatedItinerary: itinerary,
      flights,
      hotels,
      totalSpent, // Make sure your Model has this field!
    });

    await newTrip.save();

    // 5. Send complete data back
    res.status(200).json(newTrip);

  } catch (err) {
    console.error("🔥 Server Error:", err.message);
    res.status(500).json({ error: "Failed to generate trip", details: err.message });
  }
};