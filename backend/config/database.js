const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Set connection timeout
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error("❌ Database connection error:", error.message);
    console.log("⚠️  Server will continue without database connection...");
    console.log("💡 To fix this, install and start MongoDB:");
    console.log("   - Ubuntu/Debian: sudo apt install mongodb");
    console.log("   - macOS: brew install mongodb");
    console.log(
      "   - Or use MongoDB Atlas (cloud) by updating MONGODB_URI in .env"
    );

    // Don't exit in development, allow server to start for testing API structure
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
    return null;
  }
};

module.exports = connectDB;
