const express = require("express");
const client = require("prom-client");

const app = express();
const PORT = 3000;

/**
 * Collect default metrics (CPU, memory, event loop, etc.)
 */
client.collectDefaultMetrics();

/**
 * Custom metrics
 */
const requestCounter = new client.Counter({
  name: "api_requests_total",
  help: "Total number of API requests",
  labelNames: ["method", "endpoint", "status"],
});

const requestDuration = new client.Histogram({
  name: "api_request_duration_seconds",
  help: "API request duration",
  labelNames: ["method", "endpoint"],
});

/**
 * Simple API (test with Postman)
 */
app.get("/api/hello", (req, res) => {
  const end = requestDuration.startTimer();

  res.status(200).json({
    message: "Hello from Node.js API",
    source: "Postman / Browser",
  });

  requestCounter.inc({
    method: "GET",
    endpoint: "/api/hello",
    status: 200,
  });

  end({ method: "GET", endpoint: "/api/hello" });
});

/**
 * Prometheus metrics endpoint
 */
app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
