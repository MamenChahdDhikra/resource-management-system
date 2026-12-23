const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware to verify JWT token
const auth = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Accès non autorisé, token manquant",
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Token invalide, utilisateur introuvable",
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: "Compte désactivé",
      });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({
      success: false,
      error: "Token invalide",
    });
  }
};

// Middleware to check for specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Accès non autorisé",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: "Accès interdit, permissions insuffisantes",
      });
    }

    next();
  };
};

// Middleware to check if user is admin
const isAdmin = authorize("admin");

// Middleware to check if user is admin or enseignant
const isAdminOrTeacher = authorize("admin", "enseignant");

module.exports = {
  auth,
  authorize,
  isAdmin,
  isAdminOrTeacher,
};
