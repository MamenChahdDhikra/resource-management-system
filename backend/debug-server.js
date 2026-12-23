console.log("🟡 Starting server debug...");

require("dotenv").config();
console.log("✅ Environment variables loaded");

const express = require("express");
console.log("✅ Express loaded");

const cors = require("cors");
console.log("✅ CORS loaded");

const app = express();
console.log("✅ Express app created");

// Basic middleware
app.use(express.json());
app.use(cors());
console.log("✅ Basic middleware added");

// Test route
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Server is working!",
    timestamp: new Date().toISOString(),
  });
});
console.log("✅ Test route added");

const PORT = process.env.PORT || 8080;
console.log(`🟡 Attempting to start server on port ${PORT}...`);

const server = app.listen(PORT, () => {
  console.log(`🚀 SERVER STARTED SUCCESSFULLY ON PORT ${PORT}`);
  console.log(`🔗 Test URL: http://localhost:${PORT}/api/test`);
});

server.on("error", (error) => {
  console.error("❌ Server error:", error);
});

console.log("✅ Server setup complete, waiting for connections...");
