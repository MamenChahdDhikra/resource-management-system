const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const {
      nom,
      prenom,
      email,
      password,
      role,
      numeroEtudiant,
      departement,
      telephone,
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: "Un utilisateur avec cet email existe déjà",
      });
    }

    // Check if numero etudiant already exists (for students)
    if (numeroEtudiant) {
      const existingStudent = await User.findOne({ numeroEtudiant });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          error: "Ce numéro étudiant existe déjà",
        });
      }
    }

    // Create user
    const user = await User.create({
      nom,
      prenom,
      email,
      password,
      role: role || "etudiant",
      numeroEtudiant,
      departement,
      telephone,
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès",
      token,
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        numeroEtudiant: user.numeroEtudiant,
        departement: user.departement,
        telephone: user.telephone,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la création du compte",
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate email and password
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email et mot de passe requis",
      });
    }

    // Check for user
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Email ou mot de passe incorrect",
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        error: "Compte désactivé",
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Email ou mot de passe incorrect",
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: "Connexion réussie",
      token,
      user: {
        id: user._id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role,
        numeroEtudiant: user.numeroEtudiant,
        departement: user.departement,
        telephone: user.telephone,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la connexion",
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get me error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération du profil",
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const { nom, prenom, telephone, departement } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        nom: nom || req.user.nom,
        prenom: prenom || req.user.prenom,
        telephone: telephone || req.user.telephone,
        departement: departement || req.user.departement,
        updatedAt: Date.now(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      message: "Profil mis à jour avec succès",
      user,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour du profil",
    });
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  try {
    const { ancienMotDePasse, nouveauMotDePasse } = req.body;

    if (!ancienMotDePasse || !nouveauMotDePasse) {
      return res.status(400).json({
        success: false,
        error: "Mot de passe actuel et nouveau mot de passe requis",
      });
    }

    // Get user with password
    const user = await User.findById(req.user.id).select("+password");

    // Check current password
    const isMatch = await user.comparePassword(ancienMotDePasse);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        error: "Mot de passe actuel incorrect",
      });
    }

    // Update password
    user.password = nouveauMotDePasse;
    await user.save();

    res.json({
      success: true,
      message: "Mot de passe modifié avec succès",
    });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors du changement de mot de passe",
    });
  }
};

// Delete user account
const deleteAccount = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if user has active reservations
    const Reservation = require("../models/Reservation");
    const activeReservations = await Reservation.find({
      utilisateur: userId,
      statut: { $in: ["confirmee", "en_attente"] },
      dateDebut: { $gte: new Date() },
    });

    if (activeReservations.length > 0) {
      return res.status(400).json({
        success: false,
        error:
          "Impossible de supprimer le compte. Vous avez des réservations actives.",
      });
    }

    // Delete user's past reservations first
    await Reservation.deleteMany({ utilisateur: userId });

    // Delete the user
    const User = require("../models/User");
    await User.findByIdAndDelete(userId);

    res.json({
      success: true,
      message: "Compte supprimé avec succès",
    });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la suppression du compte",
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  deleteAccount,
};
