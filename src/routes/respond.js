const express = require('express');
const router = express.Router();

const { validateQueryInput } = require('../middleware/validate');
const { generateCustomerResponse } = require('../services/aiService');
const { addToHistory, getHistory, getStats } = require('../store/queryHistory');

/**
 * ROUTE 1: POST /generate-response
 * Validates query inputs, executes Gemini AI call, stores the request historically, and replies to the client.
 */
router.post('/generate-response', validateQueryInput, async (req, res) => {
  try {
    const { customer_query, context } = req.body;

    // Await core AI service processing
    const { responseText, modelUsed, generatedAt } = await generateCustomerResponse(customer_query, context);

    // Save payload and response into the datastore array
    addToHistory({
      customer_query,
      context,
      response: responseText,
      modelUsed,
      // Pass the specific payload timestamp through for consistency
      generatedAt
    });

    // Valid response payload format
    return res.status(200).json({
      response: responseText
    });
  } catch (error) {
    // Catch-all mapping logic for exceptions explicitly
    if (error.message === 'AI_SERVICE_ERROR') {
      return res.status(502).json({
        success: false,
        error: "AI service temporarily unavailable. Please try again."
      });
    }

    return res.status(500).json({
      success: false,
      error: "Internal server error."
    });
  }
});

/**
 * ROUTE 2: GET /health
 * Extremely simple heartbeat check assessing process uptime natively.
 */
router.get('/health', (req, res) => {
  return res.status(200).json({
    status: "ok",
    uptime: Math.round(process.uptime() * 100) / 100,
    timestamp: new Date().toISOString()
  });
});

/**
 * ROUTE 3: GET /history
 * Returns the entire array track record, populated by Route 1.
 */
router.get('/history', (req, res) => {
  const historyData = getHistory();
  return res.status(200).json({
    success: true,
    count: historyData.length,
    history: historyData
  });
});

/**
 * ROUTE 4: GET /stats
 * Resolves mathematical derivations of the current memory track queries.
 */
router.get('/stats', (req, res) => {
  const currentStats = getStats();
  return res.status(200).json({
    success: true,
    stats: currentStats
  });
});

module.exports = router;
