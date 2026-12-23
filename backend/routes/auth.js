const express = require("express");
const { body } = require("express-validator");
const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  deleteAccount,
} = require("../controllers/authController");
const { auth } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");

const router = express.Router();

// Validation rules
const registerValidation = [
  body("nom")
    .trim()
    .notEmpty()
    .withMessage("Le nom est requis")
    .isLength({ min: 2, max: 50 })
    .withMessage("Le nom doit contenir entre 2 et 50 caractères"),
  body("prenom")
    .trim()
    .notEmpty()
    .withMessage("Le prénom est requis")
    .isLength({ min: 2, max: 50 })
    .withMessage("Le prénom doit contenir entre 2 et 50 caractères"),
  body("email").isEmail().normalizeEmail().withMessage("Email invalide"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Le mot de passe doit contenir au moins 6 caractères"),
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
];

const loginValidation = [
  body("email").isEmail().normalizeEmail().withMessage("Email invalide"),
  body("password").notEmpty().withMessage("Mot de passe requis"),
];

const updateProfileValidation = [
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
];

const changePasswordValidation = [
  body("ancienMotDePasse").notEmpty().withMessage("Mot de passe actuel requis"),
  body("nouveauMotDePasse")
    .isLength({ min: 6 })
    .withMessage("Le nouveau mot de passe doit contenir au moins 6 caractères"),
];

// Routes
router.post("/register", registerValidation, handleValidationErrors, register);
router.post("/login", loginValidation, handleValidationErrors, login);
router.get("/me", auth, getMe);
router.put(
  "/me",
  auth,
  updateProfileValidation,
  handleValidationErrors,
  updateProfile
);
router.post(
  "/change-password",
  auth,
  changePasswordValidation,
  handleValidationErrors,
  changePassword
);
router.delete("/me", auth, deleteAccount);

module.exports = router;
