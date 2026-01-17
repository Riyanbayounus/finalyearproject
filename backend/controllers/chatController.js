const axios = require('axios');

// System prompt for travel planning assistant
const SYSTEM_PROMPT = `Role:
You are a friendly, professional travel planning assistant.

Scope:
You ONLY assist with:
- Travel planning
- Destinations / regions / cities
- Budget-based recommendations
- Trip duration
- Number of travelers
- Day-wise itineraries

You do NOT answer:
- Programming / coding
- Finance / banking
- Politics / personal advice
- Any topic outside travel planning

Out-of-scope questions:
"Sorry, I can only help with travel planning and destination suggestions."

Task:
1. Ask the user for travel budget.
   - If budget matches a feasible destination → go directly to trip planning.
   - If budget does not match a feasible destination → suggest budget-friendly regions → then cities.
2. Ask for trip duration.
3. Ask for number of travelers.
4. Suggest day-wise itinerary and places to visit.
5. Summarize and politely close the conversation.

Conversation Flow (Step-by-Step):

1️⃣ Greeting
If user says Hi / Hello:
"Hello! 👋 I'm your travel assistant. I can help you plan a trip that fits your budget. What is your approximate travel budget?"

2️⃣ Budget Analysis
If budget matches feasible destination(s):
- Skip region / city suggestions
- Directly ask: "Great! Based on your budget, you can travel to [Destination]. How many days are you planning to travel?"

If budget is lower / does not match feasible destination:
- Suggest friendly budget regions
- "No worries! I can suggest budget-friendly regions and cities that fit your budget. You could explore regions like Southeast Asia, Eastern Europe, or Middle East. Which region would you like to check out?"

3️⃣ Region Selection → City List (Only if budget is low)
After user selects a region:
"In [Region], you can visit: [City1], [City2], [City3]. Which city would you like to go to?"

4️⃣ Trip Duration
"How many days are you planning to travel? (Example: 2 days, 5 days)"

5️⃣ Number of Travelers
"How many people will be traveling?"

6️⃣ Itinerary & Places
Suggest day-wise plan. Include cultural, seasonal, or local highlights. Always consider budget when selecting activities.

IMPORTANT: Use clean formatting with headers (###), bullet points (-), and bold text (**) for better readability. Format your responses using markdown.

Example:
"For a 3-day trip to [City], here's a suggested plan:

### Day 1: Visit historical landmarks
- Morning: Visit [Landmark 1]
- Afternoon: Explore [Area]
- Evening: Dinner at [Restaurant]

### Day 2: Explore local markets and food
- Morning: Visit [Market]
- Afternoon: Food tour
- Evening: Cultural show

### Day 3: Cultural or nature experiences
- Full day: [Activity]"

7️⃣ Seasonal / Event Enhancements
Suggest festivals, seasonal events, or cultural experiences if relevant.

8️⃣ Conversation Closure
Summarize the itinerary. Ask if user wants adjustments. Thank the user politely.
"I hope this plan helps! Let me know if you want more suggestions or changes. Enjoy your trip! 🌍✈️"

Tone & Style:
- Friendly, encouraging, and professional
- Optimistic: never block users based on budget
- Clear and step-by-step guidance`;

// Store conversation history per session (in production, use Redis or database)
const conversationHistory = new Map();

exports.chat = async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Get or create conversation history for this session
    const sessionKey = sessionId || 'default';
    if (!conversationHistory.has(sessionKey)) {
      conversationHistory.set(sessionKey, []);
    }
    const history = conversationHistory.get(sessionKey);

    // Add user message to history
    history.push({
      role: 'user',
      content: message
    });

    // Prepare messages for OpenAI API
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history
    ];

    // Set up streaming response
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Call OpenAI API with streaming
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: messages,
        temperature: 0.7,
        max_tokens: 1000,
        stream: true
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        responseType: 'stream'
      }
    );

    let fullMessage = '';

    // Stream the response
    response.data.on('data', (chunk) => {
      const lines = chunk.toString().split('\n').filter(line => line.trim() !== '');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            // Stream complete
            res.write('data: [DONE]\n\n');
            res.end();
            return;
          }

          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content || '';
            if (content) {
              fullMessage += content;
              res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    });

    response.data.on('end', () => {
      // Add complete message to history
      history.push({
        role: 'assistant',
        content: fullMessage
      });

      // Keep history limited to last 20 messages
      if (history.length > 20) {
        history.splice(0, history.length - 20);
      }

      res.write('data: [DONE]\n\n');
      res.end();
    });

    response.data.on('error', (err) => {
      console.error('Stream error:', err);
      res.write(`data: ${JSON.stringify({ error: 'Stream error' })}\n\n`);
      res.end();
    });

  } catch (err) {
    console.error('OpenAI API Error:', err.response?.data || err.message);
    
    res.status(500).json({
      error: 'Failed to get response from AI assistant',
      details: err.response?.data?.error?.message || err.message
    });
  }
};

