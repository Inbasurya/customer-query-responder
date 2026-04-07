require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testAll() {
  const models = ['gemini-2.5-flash', 'gemini-1.5-pro', 'gemini-pro', 'gemini-1.5-flash-latest'];
  const key = process.env.GEMINI_API_KEY;
  if (!key) return console.log("NO KEY");
  
  const genAI = new GoogleGenerativeAI(key);
  
  for (const m of models) {
    try {
      console.log(`Testing ${m}...`);
      const model = genAI.getGenerativeModel({ model: m });
      const res = await model.generateContent("hello");
      console.log(`SUCCESS on ${m}:`, res.response.text());
      return; // Exit if one succeeds
    } catch (err) {
      console.log(`FAILED on ${m}:`, err.message.substring(0, 150));
    }
  }
}
testAll();
