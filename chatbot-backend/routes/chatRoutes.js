import express from "express";
import pool from "../db.js";
import stringSimilarity from "string-similarity";

const router = express.Router();

// 🎯 Enhanced greeting responses with multiple variations
const greetings = [
  { 
    input: "hello", 
    reply: "Hi there! Welcome to EFOY Bus Services. How can I help you with your bus booking today?",
    variations: ["hello", "hi", "hey", "hi there", "hello there"]
  },
  { 
    input: "hi", 
    reply: "Hello! Need help with booking a bus ticket or checking available routes?",
    variations: ["hi", "hello", "hey", "hiya", "howdy"]
  },
  { 
    input: "hey", 
    reply: "Hey! I'm here to assist you with your travel plans. What can I help you with?",
    variations: ["hey", "heyy", "heyyy", "yo"]
  },
  { 
    input: "good morning", 
    reply: "Good morning! Ready to plan your bus journey today?",
    variations: ["good morning", "morning", "gm", "good morn"]
  },
  { 
    input: "good afternoon", 
    reply: "Good afternoon! How can I help with your bus bookings?",
    variations: ["good afternoon", "afternoon", "ga", "good afternoon"]
  },
  { 
    input: "good evening", 
    reply: "Good evening! Looking to book a bus ticket for your travel?",
    variations: ["good evening", "evening", "ge", "good eve"]
  },
  { 
    input: "hello chatbot", 
    reply: "Hello! I'm EFOY Bus Assistant, here to help you with bus bookings, routes, and travel information.",
    variations: ["hello chatbot", "hi bot", "hey chatbot", "hello bus assistant"]
  }
];

// 🚍 Comprehensive bus booking FAQs with categories
const bookingFAQs = [
  // Booking & Reservation
  { 
    question: "how to book a ticket", 
    answer: "You can book a bus ticket online through our website or mobile app. Simply select your departure city, destination, travel date, number of passengers, and choose your preferred bus. You can then select seats and proceed to payment.",
    category: "booking",
    keywords: ["book", "ticket", "reserve", "booking process"]
  },
  { 
    question: "cancel booking", 
    answer: "To cancel a booking: 1) Log into your account 2) Go to 'My Bookings' section 3) Find the booking you want to cancel 4) Click 'Cancel Booking' 5) Confirm cancellation. Refunds are processed within 5-7 business days.",
    category: "cancellation",
    keywords: ["cancel", "cancellation", "refund", "cancel booking"]
  },
  { 
    question: "bus fare", 
    answer: "Bus fares vary based on route, bus type, and travel time. You can check exact fares by entering your departure and arrival cities on our booking page. For detailed fare information or special routes, contact EFOY Bus at +251 912 345 678 or email support@efoybus.com.",
    category: "pricing",
    keywords: ["fare", "price", "cost", "how much", "ticket price"]
  },
  
  // Booking Management
  { 
    question: "available buses", 
    answer: "You can see all available buses for your route by searching on our booking page. We offer different bus types: Standard (economy), Executive (premium), and Luxury (VIP) with varying amenities.",
    category: "availability",
    keywords: ["available", "buses", "schedules", "routes available"]
  },
  { 
    question: "check booking status", 
    answer: "To check your booking status: 1) Log into your account 2) Navigate to 'My Bookings' 3) View your current and past bookings. You'll see status like 'Confirmed', 'Pending', or 'Cancelled'. You'll also receive email/SMS updates.",
    category: "booking",
    keywords: ["status", "booking status", "check booking", "ticket status"]
  },
  { 
    question: "change seat", 
    answer: "You can change your seat up to 2 hours before departure: 1) Go to 'My Bookings' 2) Select 'Change Seat' 3) Choose from available seats 4) Confirm changes. Note: Seat changes may incur additional fees if upgrading to premium seats.",
    category: "modification",
    keywords: ["change seat", "seat change", "modify seat", "different seat"]
  },
  
  // Policies & Information
  { 
    question: "luggage policy", 
    answer: "Our luggage policy: • 1 carry-on bag (max 7kg) • 1 checked baggage (max 20kg) • Extra luggage: ₵50 per additional bag • Prohibited items: flammable materials, weapons, illegal substances. Oversized luggage may require special arrangement.",
    category: "policies",
    keywords: ["luggage", "baggage", "bags", "carry on", "luggage policy"]
  },
  { 
    question: "bus amenities", 
    answer: "Our buses offer: • Air conditioning • Comfortable reclining seats • Free WiFi (on most routes) • Charging ports • On-board entertainment • Restrooms (on long routes) • Snack service (premium buses)",
    category: "services",
    keywords: ["amenities", "facilities", "features", "what's included"]
  },
  { 
    question: "payment methods", 
    answer: "We accept: • Credit/Debit Cards (Visa, MasterCard) • Mobile Money (MTN, Vodafone, AirtelTigo) • Bank Transfer • Cash at our terminal offices • Payment plans available for group bookings",
    category: "payment",
    keywords: ["payment", "pay", "payment methods", "how to pay"]
  },
  
  // Support & Contact
  { 
    question: "contact info", 
    answer: "EFOY Bus Contact Information: 📞 Phone: +251 912 345 678 📧 Email: support@efoybus.com 🌐 Website: www.efoybus.com 🏢 Office: Main Terminal, Addis Ababa 📍 Address: EFOY Bus Terminal, Bole Road, Addis Ababa",
    category: "support",
    keywords: ["contact", "phone", "email", "support", "customer service"]
  },
  { 
    question: "group booking", 
    answer: "For group bookings (10+ passengers): • 10-15% discount available • Dedicated group coordinator • Flexible payment options • Custom pickup/dropoff points Contact our group booking desk at +251 912 345 679 or groups@efoybus.com",
    category: "booking",
    keywords: ["group", "groups", "multiple people", "corporate booking"]
  },
  { 
    question: "refund policy", 
    answer: "Refund Policy: • 100% refund if cancelled 24+ hours before departure • 50% refund if cancelled 6-24 hours before departure • No refund if cancelled less than 6 hours before departure • Refunds processed in 5-7 business days",
    category: "policies",
    keywords: ["refund", "money back", "cancellation refund", "refund policy"]
  }
];

// 💡 Enhanced fallback suggestions categorized by user intent
const fallbackSuggestions = {
  booking: [
    "How do I book a bus ticket online?",
    "What documents do I need for booking?",
    "Can I book for someone else?",
    "How far in advance can I book?"
  ],
  cancellation: [
    "How do I cancel my bus ticket?",
    "What is your cancellation policy?",
    "How long does refund processing take?",
    "Can I get a full refund?"
  ],
  pricing: [
    "How much is a ticket from [city] to [city]?",
    "Are there student discounts?",
    "Do children pay full fare?",
    "Are there seasonal price changes?"
  ],
  routes: [
    "What routes do you operate?",
    "Do you have overnight buses?",
    "How long is the journey from [city] to [city]?",
    "Are there direct buses to [destination]?"
  ],
  general: [
    "What time should I arrive at the terminal?",
    "Do you have wheelchair accessible buses?",
    "Can I bring pets on the bus?",
    "What happens if I miss my bus?"
  ]
};

// 🛠️ Utility Functions
class ChatbotUtils {
  // Enhanced route detection with multiple patterns
  static detectRoute(message) {
    const patterns = [
      /from\s+([a-zA-Z\s]+?)\s+to\s+([a-zA-Z\s]+)/i,
      /([a-zA-Z\s]+)\s+to\s+([a-zA-Z\s]+)/i,
      /travel\s+from\s+([a-zA-Z\s]+)\s+to\s+([a-zA-Z\s]+)/i,
      /bus\s+from\s+([a-zA-Z\s]+)\s+to\s+([a-zA-Z\s]+)/i
    ];
    
    for (let pattern of patterns) {
      const match = message.match(pattern);
      if (match) {
        return { 
          from: match[1].trim(), 
          to: match[2].trim() 
        };
      }
    }
    return null;
  }

  // Detect user intent from message
  static detectIntent(message) {
    const lowerMsg = message.toLowerCase();
    
    const intentKeywords = {
      booking: ["book", "reserve", "ticket", "buy", "purchase"],
      cancellation: ["cancel", "refund", "money back", "terminate"],
      pricing: ["price", "cost", "fare", "how much", "fee"],
      routes: ["route", "schedule", "time", "duration", "how long"],
      support: ["contact", "help", "support", "phone", "email"],
      luggage: ["luggage", "baggage", "bag", "carry", "suitcase"],
      payment: ["payment", "pay", "card", "mobile money", "cash"]
    };

    for (const [intent, keywords] of Object.entries(intentKeywords)) {
      if (keywords.some(keyword => lowerMsg.includes(keyword))) {
        return intent;
      }
    }
    
    return "general";
  }

  // Calculate enhanced similarity score
  static calculateSimilarity(message, target, keywords = []) {
    const baseSimilarity = stringSimilarity.compareTwoStrings(
      message.toLowerCase(), 
      target.toLowerCase()
    );
    
    // Bonus for keyword matches
    const keywordBonus = keywords.some(keyword => 
      message.toLowerCase().includes(keyword.toLowerCase())
    ) ? 0.2 : 0;
    
    return baseSimilarity + keywordBonus;
  }

  // Format response with consistent structure
  static formatResponse(reply, suggestions = null, intent = null) {
    const response = { reply };
    if (suggestions) response.suggestions = suggestions;
    if (intent) response.detectedIntent = intent;
    return response;
  }
}

// 📊 Request logging middleware
// In your chatRoutes.js - fix the requestLogger
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  
  // ✅ Safe access to req.body.message
  const message = req.body?.message || "No message provided";
  
  console.log(`[${timestamp}] ${req.method} ${req.path} - Message: "${message}"`);
  next();
};

// Make sure this comes AFTER you define requestLogger
router.use(requestLogger);

// 🎯 Main chatbot endpoint
router.post("/", async (req, res) => {
  const { message } = req.body;
  
  // Input validation
  if (!message || message.trim().length === 0) {
    return res.status(400).json({ 
      error: "Message is required",
      reply: "Please provide a message so I can help you."
    });
  }

  if (message.length > 500) {
    return res.status(400).json({
      error: "Message too long",
      reply: "Your message is too long. Please keep it under 500 characters."
    });
  }

  const lowerMsg = message.toLowerCase().trim();

  try {
    // 🔹 Step 1: Check for greetings
    for (let greet of greetings) {
      const similarity = ChatbotUtils.calculateSimilarity(
        lowerMsg, 
        greet.input, 
        greet.variations
      );
      
      if (similarity > 0.4) {
        console.log(`Matched greeting: "${greet.input}" with similarity: ${similarity}`);
        return res.json(ChatbotUtils.formatResponse(greet.reply));
      }
    }

    // 🔹 Step 2: Detect route query
    const route = ChatbotUtils.detectRoute(lowerMsg);
    if (route) {
      const { from, to } = route;
      console.log(`Detected route query: from ${from} to ${to}`);
      
      const routeReply = `For bus services from ${from} to ${to}, you can check available buses, schedules, and fares on our booking page. The journey typically takes [duration] and fares start from [amount]. For exact details, contact EFOY Bus at +251 912 345 678.`;
      
      return res.json(ChatbotUtils.formatResponse(routeReply));
    }

    // 🔹 Step 3: Check database FAQs
    let bestMatch = { score: 0, answer: null, source: null };
    
    try {
      const result = await pool.query("SELECT question, answer, category FROM faqs WHERE active = true");
      const dbFAQs = result.rows;

      for (let faq of dbFAQs) {
        const similarity = ChatbotUtils.calculateSimilarity(lowerMsg, faq.question);
        if (similarity > bestMatch.score) {
          bestMatch.score = similarity;
          bestMatch.answer = faq.answer;
          bestMatch.source = "database";
          bestMatch.category = faq.category;
        }
      }
    } catch (dbError) {
      console.warn("Database query failed, using local FAQs only:", dbError.message);
    }

    // 🔹 Step 4: Check local booking FAQs
    for (let faq of bookingFAQs) {
      const similarity = ChatbotUtils.calculateSimilarity(
        lowerMsg, 
        faq.question, 
        faq.keywords
      );
      
      if (similarity > bestMatch.score) {
        bestMatch.score = similarity;
        bestMatch.answer = faq.answer;
        bestMatch.source = "local";
        bestMatch.category = faq.category;
      }
    }

    // 🔹 Step 5: Respond based on best match
    const detectedIntent = ChatbotUtils.detectIntent(lowerMsg);
    
    if (bestMatch.score > 0.5) {
      console.log(`Best match: ${bestMatch.source} FAQ, score: ${bestMatch.score}, category: ${bestMatch.category}`);
      return res.json(ChatbotUtils.formatResponse(
        bestMatch.answer, 
        null, 
        detectedIntent
      ));
    } else {
      console.log(`No good match found. Best score: ${bestMatch.score}. Using fallback.`);
      
      // Get relevant suggestions based on detected intent
      const relevantSuggestions = fallbackSuggestions[detectedIntent] || 
                                fallbackSuggestions.general;
      
      return res.json(ChatbotUtils.formatResponse(
        "I'm not sure I understand completely. Here are some questions I can help with:",
        relevantSuggestions,
        detectedIntent
      ));
    }

  } catch (error) {
    console.error("Chatbot processing error:", error);
    
    return res.status(500).json({
      error: "Internal server error",
      reply: "I'm experiencing technical difficulties. Please try again in a few moments or contact our support team at +251 912 345 678."
    });
  }
});

// 🔍 Additional endpoints for enhanced functionality
router.get("/suggestions", (req, res) => {
  const { category } = req.query;
  
  if (category && fallbackSuggestions[category]) {
    return res.json({
      category,
      suggestions: fallbackSuggestions[category]
    });
  }
  
  res.json({
    all_categories: Object.keys(fallbackSuggestions),
    suggestions: fallbackSuggestions.general
  });
});

router.get("/faqs", async (req, res) => {
  try {
    const result = await pool.query("SELECT question, answer, category FROM faqs WHERE active = true");
    res.json({
      count: result.rows.length,
      faqs: result.rows
    });
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    res.status(500).json({ error: "Failed to fetch FAQs" });
  }
});

// Health check endpoint
router.get("/health", (req, res) => {
  res.json({ 
    status: "healthy", 
    timestamp: new Date().toISOString(),
    service: "EFOY Bus Chatbot API"
  });
});

export default router;