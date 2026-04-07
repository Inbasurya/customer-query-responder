require("dotenv").config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function generateCustomerResponse(customerQuery, context) {
  // Guard: fail fast if API key is missing
  if (!process.env.GEMINI_API_KEY) {
    console.error("ERROR: GEMINI_API_KEY is missing from .env file");
    throw new Error("AI_SERVICE_ERROR");
  }

  // Initialize Gemini with API key
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  // Use gemini-2.5-flash — correct model for v1beta API
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  // Build dynamic prompt — business context injected per request
  const prompt = `You are a professional customer support agent for: ${context}.

Follow these rules strictly:
- Keep your response to 2-3 sentences unless the question needs more detail
- Never invent order numbers, dates, prices, or personal data
- If asked about order status: ask for their order ID politely
- If asked about pricing: give general guidance and suggest contacting the team
- If asked about returns or refunds: explain the general process warmly
- Always sound human and warm — never robotic or overly formal

Customer query: ${customerQuery}`;

  try {
    // Call the Gemini API
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    return {
      responseText: text,
      modelUsed: "gemini-2.5-flash",
      generatedAt: new Date().toISOString()
    };
  } catch (error) {
    // Log full error details for debugging
    console.error("Gemini API error:", error.message);
    throw new Error("AI_SERVICE_ERROR");
  }
}

module.exports = { generateCustomerResponse };
