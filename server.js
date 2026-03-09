const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Config ──────────────────────────────────────────────────────────────────
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_VERSION = "2023-06-01";

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ── Health check ────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({ status: "ok", message: "Claude proxy is running" });
});

// ── Proxy endpoint ──────────────────────────────────────────────────────────
app.post("/api/chat", async (req, res) => {
  // Validate API key is configured
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: "Server misconfiguration: ANTHROPIC_API_KEY is not set",
    });
  }

  // Validate request body
  const { messages, model, max_tokens, system } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: "Invalid request: 'messages' array is required and cannot be empty",
    });
  }

  // Build the payload to forward to Anthropic
  const payload = {
    model: model || "claude-sonnet-4-20250514",
    max_tokens: max_tokens || 1024,
    messages,
  };

  // Include system prompt if provided
  if (system) {
    payload.system = system;
  }

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": ANTHROPIC_VERSION,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    return res.json(data);
  } catch (err) {
    console.error("Proxy error:", err.message);
    return res.status(502).json({
      error: "Failed to reach Anthropic API",
      details: err.message,
    });
  }
});

// ── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Claude proxy listening on port ${PORT}`);
  console.log(`API key configured: ${ANTHROPIC_API_KEY ? "yes" : "NO — set ANTHROPIC_API_KEY env var"}`);
});
