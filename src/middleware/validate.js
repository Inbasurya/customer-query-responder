/**
 * Middleware handling early validation and sanitization for AI queries.
 * Validates existence, type, bounds, and cleans raw input.
 */
function validateQueryInput(req, res, next) {
  // 1. Check if the request body is empty or not an object
  if (!req.body || typeof req.body !== 'object' || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Request body is required." });
  }

  // 2. Check if customer_query exists in the object
  if (!('customer_query' in req.body)) {
    return res.status(400).json({ error: "customer_query is required." });
  }

  // 3. Check if context exists in the object
  if (!('context' in req.body)) {
    return res.status(400).json({ error: "context is required." });
  }

  // 4. Ensure both properties are strings
  if (typeof req.body.customer_query !== 'string' || typeof req.body.context !== 'string') {
    return res.status(400).json({ error: "customer_query and context must be strings." });
  }

  let { customer_query, context } = req.body;

  // 5. Check if query is empty after basic trimming
  if (customer_query.trim().length === 0) {
    return res.status(400).json({ error: "customer_query cannot be empty." });
  }

  // 6. Check if context is empty after basic trimming
  if (context.trim().length === 0) {
    return res.status(400).json({ error: "context cannot be empty." });
  }

  // 7. Enforce max length on customer query
  if (customer_query.length > 500) {
    return res.status(400).json({ error: "customer_query must be under 500 characters." });
  }

  // 8. Enforce max length on context
  if (context.length > 200) {
    return res.status(400).json({ error: "context must be under 200 characters." });
  }

  // 9. Strip any HTML tags from both fields
  customer_query = customer_query.replace(/<[^>]*>/g, "");
  context = context.replace(/<[^>]*>/g, "");

  // 10. Trim the fully cleaned fields
  customer_query = customer_query.trim();
  context = context.trim();

  // 11. Reassign the sanitized values back to req.body
  req.body.customer_query = customer_query;
  req.body.context = context;

  // 12. Proceed to the next middleware/route handler
  next();
}

module.exports = { validateQueryInput };
