const express = require("express");
const { body } = require("express-validator");
const User = require("../models/User");
const Reservation = require("../models/Reservation");
const Ressource = require("../models/Ressource");
const { auth, isAdmin } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");

const router = express.Router();

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search, isActive } = req.query;

    // Build query
    let query = {};

    if (role) {
      query.role = role;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: "i" } },
        { prenom: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { numeroEtudiant: { $regex: search, $options: "i" } },
      ];
    }

    // Execute query with pagination
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const total = await User.countDocuments(query);

    res.json({
      success: true,
      count: users.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des utilisateurs",
    });
  }
};

// @desc    Get single user
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Utilisateur non trouvé",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération de l'utilisateur",
    });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private (Admin only)
const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Utilisateur non trouvé",
      });
    }

    const {
      nom,
      prenom,
      email,
      role,
      numeroEtudiant,
      departement,
      telephone,
      isActive,
    } = req.body;

    // Check if email is already taken by another user
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: "Cet email est déjà utilisé",
        });
      }
    }

    // Check if numero etudiant is already taken by another user
    if (numeroEtudiant && numeroEtudiant !== user.numeroEtudiant) {
      const existingStudent = await User.findOne({ numeroEtudiant });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          error: "Ce numéro étudiant est déjà utilisé",
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        nom: nom || user.nom,
        prenom: prenom || user.prenom,
        email: email || user.email,
        role: role || user.role,
        numeroEtudiant:
          numeroEtudiant !== undefined ? numeroEtudiant : user.numeroEtudiant,
        departement: departement !== undefined ? departement : user.departement,
        telephone: telephone !== undefined ? telephone : user.telephone,
        isActive: isActive !== undefined ? isActive : user.isActive,
        updatedAt: Date.now(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      message: "Utilisateur mis à jour avec succès",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update user error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour de l'utilisateur",
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Utilisateur non trouvé",
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        error: "Vous ne pouvez pas supprimer votre propre compte",
      });
    }

    // Check if user has active reservations
    const activeReservations = await Reservation.find({
      utilisateur: req.params.id,
      statut: { $in: ["En attente", "Confirmée"] },
      dateFin: { $gte: new Date() },
    });

    if (activeReservations.length > 0) {
      return res.status(400).json({
        success: false,
        error:
          "Impossible de supprimer un utilisateur avec des réservations actives",
      });
    }

    // Soft delete (deactivate user)
    await User.findByIdAndUpdate(req.params.id, {
      isActive: false,
      updatedAt: Date.now(),
    });

    res.json({
      success: true,
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la suppression de l'utilisateur",
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    // Get current date for filtering
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    // Count users
    const totalUsers = await User.countDocuments({ isActive: true });
    const totalAdmins = await User.countDocuments({
      role: "admin",
      isActive: true,
    });
    const totalTeachers = await User.countDocuments({
      role: "enseignant",
      isActive: true,
    });
    const totalStudents = await User.countDocuments({
      role: "etudiant",
      isActive: true,
    });

    // Count resources
    const totalResources = await Ressource.countDocuments({ isActive: true });
    const totalRooms = await Ressource.countDocuments({
      type: "Salle",
      isActive: true,
    });
    const totalEquipment = await Ressource.countDocuments({
      type: "Equipement",
      isActive: true,
    });
    const availableResources = await Ressource.countDocuments({
      statut: "Disponible",
      isActive: true,
    });

    // Count reservations
    const totalReservations = await Reservation.countDocuments();
    const pendingReservations = await Reservation.countDocuments({
      statut: "En attente",
    });
    const confirmedReservations = await Reservation.countDocuments({
      statut: "Confirmée",
    });
    const monthlyReservations = await Reservation.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    // Get recent reservations
    const recentReservations = await Reservation.find()
      .populate("ressource", "nom type")
      .populate("utilisateur", "nom prenom email")
      .sort({ createdAt: -1 })
      .limit(5);

    // Get popular resources (most reserved)
    const popularResources = await Reservation.aggregate([
      {
        $match: {
          statut: { $in: ["Confirmée", "Terminée"] },
          dateDebut: { $gte: startOfMonth },
        },
      },
      {
        $group: {
          _id: "$ressource",
          reservationCount: { $sum: 1 },
        },
      },
      { $sort: { reservationCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "ressources",
          localField: "_id",
          foreignField: "_id",
          as: "resource",
        },
      },
      {
        $unwind: "$resource",
      },
      {
        $project: {
          _id: 1,
          reservationCount: 1,
          "resource.nom": 1,
          "resource.type": 1,
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          admins: totalAdmins,
          teachers: totalTeachers,
          students: totalStudents,
        },
        resources: {
          total: totalResources,
          rooms: totalRooms,
          equipment: totalEquipment,
          available: availableResources,
        },
        reservations: {
          total: totalReservations,
          pending: pendingReservations,
          confirmed: confirmedReservations,
          thisMonth: monthlyReservations,
        },
        recent: {
          reservations: recentReservations,
          popularResources: popularResources,
        },
      },
    });
  } catch (error) {
    console.error("Get dashboard stats error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des statistiques",
    });
  }
};

// Validation rules
const updateUserValidation = [
  body("nom")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Le nom doit contenir entre 2 et 50 caractères"),
  body("prenom")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Le prénom doit contenir entre 2 et 50 caractères"),
  body("email")
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage("Email invalide"),
  body("role")
    .optional()
    .isIn(["admin", "enseignant", "etudiant"])
    .withMessage("Rôle invalide"),
  body("numeroEtudiant")
    .optional()
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage("Le numéro étudiant doit contenir entre 3 et 20 caractères"),
  body("departement")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Le département ne peut pas dépasser 100 caractères"),
  body("telephone")
    .optional()
    .trim()
    .matches(/^[\d\s\-\+\(\)]+$/)
    .withMessage("Numéro de téléphone invalide"),
  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive doit être un booléen"),
];

// Routes
router.get("/users", auth, isAdmin, getUsers);
router.get("/users/:id", auth, isAdmin, getUser);
router.put(
  "/users/:id",
  auth,
  isAdmin,
  updateUserValidation,
  handleValidationErrors,
  updateUser
);
router.delete("/users/:id", auth, isAdmin, deleteUser);
router.get("/stats", auth, isAdmin, getDashboardStats);

module.exports = router;
