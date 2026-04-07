require('dotenv').config();

const express = require('express');
const cors = require('cors');
const respondRouter = require('./routes/respond');

const app = express();

// Set up standardized payload bounds
app.use(express.json({ limit: "10kb" }));

// Initialize base CORS allowance
app.use(cors());

// Custom Request Logging middleware handling all HTTP hits
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Map routes under primary namespace
app.use('/', respondRouter);

// Defined missing fallback mapping for unidentified paths
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found.",
    availableRoutes: [
      "POST /generate-response",
      "GET /health",
      "GET /history",
      "GET /stats"
    ]
  });
});

// General fail-proof exception pipeline over Express' default layout
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: "Something went wrong."
  });
});

// Port mapping from standardized environment
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log("================================");
  console.log(" Customer Query Responder");
  console.log(` Port : ${PORT}`);
  console.log(" Routes: POST /generate-response");
  console.log("         GET  /health");
  console.log("         GET  /history");
  console.log("         GET  /stats");
  console.log("================================");
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use.`);
    console.error(`Run this to fix it: kill -9 $(lsof -ti:${PORT})`);
    process.exit(1);
  } else {
    throw err;
  }
});
