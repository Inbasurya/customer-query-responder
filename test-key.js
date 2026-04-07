require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function test() {
  try {
    const key = process.env.GEMINI_API_KEY;
    console.log("Using API Key starting with:", key.substring(0, 10));
    
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + key);
    const data = await response.json();
    console.log("AVAILABLE MODELS:");
    data.models.map(m => console.log(m.name)).slice(0, 5);
  } catch (error) {
    console.log("ERROR:", error.message);
  }
}
test();
