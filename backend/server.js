const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
require("dotenv").config();

// Import database connection
const connectDB = require("./config/database");

// Import middleware
const { errorHandler, notFound } = require("./middleware/validation");

// Import routes
const authRoutes = require("./routes/auth");
const resourceRoutes = require("./routes/resources");
const reservationRoutes = require("./routes/reservations");
const adminRoutes = require("./routes/admin");
const maintenanceRoutes = require("./routes/maintenances");

// Initialize express app
const app = express();

// Connect to database
connectDB();

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    const allowedOrigins = [
      "http://localhost:3000",
      "http://localhost:3002",
      "http://localhost:5000",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3002",
      "http://127.0.0.1:5000",
      process.env.FRONTEND_URL,
    ].filter(Boolean);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Non autorisé par CORS"));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Logging middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// Serve static files (for uploaded images)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/maintenances", maintenanceRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Serveur de gestion des ressources actif",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// API documentation endpoint
app.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "API de Gestion des Ressources Universitaires",
    version: "1.0.0",
    endpoints: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
        profile: "GET /api/auth/me",
        updateProfile: "PUT /api/auth/profile",
        changePassword: "PUT /api/auth/change-password",
      },
      resources: {
        getAll: "GET /api/resources",
        getOne: "GET /api/resources/:id",
        create: "POST /api/resources (Admin only)",
        update: "PUT /api/resources/:id (Admin only)",
        delete: "DELETE /api/resources/:id (Admin only)",
        getAvailable: "GET /api/resources/available",
      },
      reservations: {
        getAll: "GET /api/reservations",
        getOne: "GET /api/reservations/:id",
        getMy: "GET /api/reservations/my-reservations",
        create: "POST /api/reservations",
        update: "PUT /api/reservations/:id",
        cancel: "DELETE /api/reservations/:id",
      },
      admin: {
        getUsers: "GET /api/admin/users (Admin only)",
        getUser: "GET /api/admin/users/:id (Admin only)",
        updateUser: "PUT /api/admin/users/:id (Admin only)",
        deleteUser: "DELETE /api/admin/users/:id (Admin only)",
        getStats: "GET /api/admin/stats (Admin only)",
      },
    },
  });
});

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 8080;

const server = app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur le port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📖 API docs: http://localhost:${PORT}/api`);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.log(`Erreur: ${err.message}`);
  // Close server & exit process
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.log(`Erreur: ${err.message}`);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("👋 SIGTERM reçu, arrêt gracieux du serveur...");
  server.close(() => {
    console.log("✅ Processus terminé");
  });
});

module.exports = app;
