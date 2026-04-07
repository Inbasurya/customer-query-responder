# Customer Query Auto-Responder

A REST API that generates AI-powered responses to customer support queries for small businesses. Built with Node.js, Express, and Gemini AI.

---
##  Objective

Build a backend service that generates AI-powered responses to customer queries using Gemini AI for small businesses.

## Setup Instructions

**What you need before starting:**
- Node.js v18 or higher — download at https://nodejs.org
- A free Gemini API key — get one at https://aistudio.google.com/apikey

**Step 1 — Clone the repository**
```bash
git clone 
cd customer-query-responder
```

**Step 2 — Install dependencies**
```bash
npm install
```

**Step 3 — Create your environment file**
```bash
cp .env.example .env
```

Open `.env` and add your Gemini API key:
GEMINI_API_KEY=paste_your_key_here
PORT=3000

Your key stays local. The `.env` file is in `.gitignore` and will never be pushed to GitHub.

---

## How to Run the API

**Development mode** (auto-restarts when you change files):
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

When the server starts you will see:
================================
Customer Query Responder
Port : 3000
Routes: POST /generate-response
GET  /health
GET  /history
GET  /stats

The API is now running at `http://localhost:3000`

If you see "port already in use":
```bash
kill -9 $(lsof -ti:3000) && npm run dev
```

---

## Example Requests and Responses

Open a new terminal tab while the server is running and try these.

---

### Example 1 — Order status

**Request:**
```bash
curl -X POST http://localhost:3000/generate-response \
  -H "Content-Type: application/json" \
  -d '{"customer_query": "Where is my order? I placed it 3 days ago.", "context": "E-commerce store"}'
```

**Response:**
```json
{
  "response": "I can definitely help you check on your order! Could you please provide your order ID? Once I have that I will look into the status right away."
}
```

---

### Example 2 — Return policy

**Request:**
```bash
curl -X POST http://localhost:3000/generate-response \
  -H "Content-Type: application/json" \
  -d '{"customer_query": "Can I return a dress I bought last week?", "context": "Online fashion store"}'
```

**Response:**
```json
{
  "response": "Of course, we want you to be completely happy with your purchase! Could you share your order ID so I can check the details and walk you through our return process?"
}
```

---

### Example 3 — Pricing question

**Request:**
```bash
curl -X POST http://localhost:3000/generate-response \
  -H "Content-Type: application/json" \
  -d '{"customer_query": "How much does the premium plan cost?", "context": "B2B project management software"}'
```

**Response:**
```json
{
  "response": "Pricing depends on your team size and the features you need. I would recommend reaching out to our sales team — they can give you an exact quote and walk you through each plan."
}
```

---

### Example 4 — Restaurant query

**Request:**
```bash
curl -X POST http://localhost:3000/generate-response \
  -H "Content-Type: application/json" \
  -d '{"customer_query": "Do you have vegan options?", "context": "Local Italian restaurant"}'
```

**Response:**
```json
{
  "response": "Yes, we have several vegan-friendly dishes on our menu! I would suggest checking our website for the full list or calling us so we can walk you through today's options."
}
```

---

### Example 5 — Health check

**Request:**
```bash
curl http://localhost:3000/health
```

**Response:**
```json
{
  "status": "ok",
  "uptime": 142.34,
  "timestamp": "2025-04-07T06:00:00.000Z"
}
```

---

### Example 6 — View query history

**Request:**
```bash
curl http://localhost:3000/history
```

**Response:**
```json
{
  "success": true,
  "count": 2,
  "history": [
    {
      "id": "1712394600123abc",
      "customer_query": "Where is my order?",
      "context": "E-commerce store",
      "response": "Could you please share your order ID...",
      "generatedAt": "2025-04-07T06:00:00.000Z"
    }
  ]
}
```

---

### Example 7 — Usage stats

**Request:**
```bash
curl http://localhost:3000/stats
```

**Response:**
```json
{
  "success": true,
  "stats": {
    "totalQueries": 4,
    "uniqueContexts": 3,
    "lastQueried": "2025-04-07T06:00:00.000Z"
  }
}
```

---

### Example 8 — Empty input (validation)

**Request:**
```bash
curl -X POST http://localhost:3000/generate-response \
  -H "Content-Type: application/json" \
  -d '{"customer_query": "   ", "context": "Any store"}'
```

**Response:**
```json
{ "error": "customer_query cannot be empty." }
```

---

### Example 9 — Missing field (validation)

**Request:**
```bash
curl -X POST http://localhost:3000/generate-response \
  -H "Content-Type: application/json" \
  -d '{"customer_query": "Hello"}'
```

**Response:**
```json
{ "error": "'customer_query' and 'context' are required fields." }
```

---

### Example 10 — Unknown route

**Request:**
```bash
curl http://localhost:3000/something-random
```

**Response:**
```json
{
  "success": false,
  "error": "Route not found.",
  "availableRoutes": [
    "POST /generate-response",
    "GET /health",
    "GET /history",
    "GET /stats"
  ]
}
```

---

## How the AI Works

Each request builds a prompt dynamically. The business context is injected so Gemini knows exactly who it is representing.

The same query sent with "Luxury Italian suit shop" gets a completely different response than one sent with "B2B SaaS platform". No code changes needed — just change the context field.


## Request Flow

Client → Express Route → Validation Middleware → AI Service → Gemini API → Response → Store History → Return JSON


## Step-by-step:
	1.	Client sends request to /generate-response
	2.	Express route receives the request
	3.	Validation middleware checks input (length, type, empty fields)
	4.	AI service builds a structured prompt
	5.	Request is sent to Gemini API
	6.	Gemini generates a response
	7.	Response is stored in query history (in-memory)
	8.	Final JSON response is returned to the client


**Exact prompt sent to Gemini on every request:**
You are a professional customer support agent for: {context}.
Follow these rules strictly:

Keep responses to 2-3 sentences unless more detail is needed
Never invent order numbers, dates, prices, or personal data
If asked about order status: ask for the order ID politely
If asked about pricing: give general guidance
If asked about returns: explain the process warmly
Always sound human and warm — never robotic

Customer query: {customerQuery}

---

## Edge Cases Handled

| Problem | Status | Message |
|---------|--------|---------|
| Missing customer_query | 400 | Fields are required |
| Missing context | 400 | Fields are required |
| Empty string after trim | 400 | Cannot be empty |
| Non-string value | 400 | Must be strings |
| customer_query over 500 chars | 400 | Under 500 characters only |
| context over 200 chars | 400 | Under 200 characters only |
| HTML tags in input | — | Stripped silently |
| Body over 10kb | 400 | Rejected by Express size limit |
| Gemini API failure | 502 | Service temporarily unavailable |
| Rate limit hit | 429 | Wait and retry |
| Unknown route | 404 | Not found + valid routes listed |

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Node.js v18+ | Runtime |
| Express | Web framework |
| Gemini API (gemini-2.0-flash) | AI response generation |
| @google/generative-ai | Official Gemini SDK |
| dotenv | Environment variables |
| cors | Cross-origin support |
| nodemon | Dev auto-restart |

---

## Project Structure
customer-query-responder/
├── src/
│   ├── index.js              # Entry point, middleware, server start
│   ├── routes/
│   │   └── respond.js        # All 4 API routes
│   ├── services/
│   │   └── aiService.js      # Gemini API call + dynamic prompt
│   ├── middleware/
│   │   └── validate.js       # Input validation — 8 checks
│   └── store/
│       └── queryHistory.js   # In-memory history (max 100 entries)
├── .env                      # Secrets — never commit this
├── .env.example              # Safe template, placeholder values only
├── package.json
└── README.md