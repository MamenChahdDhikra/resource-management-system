const express = require("express");
const { body } = require("express-validator");
const {
  getMaintenances,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  getMaintenanceStats,
} = require("../controllers/maintenanceController");
const { auth, isAdmin } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");

const router = express.Router();

// Validation rules
const createMaintenanceValidation = [
  body("ressourceId")
    .notEmpty()
    .withMessage("La ressource est requise")
    .isMongoId()
    .withMessage("ID de ressource invalide"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("La description est requise")
    .isLength({ min: 10, max: 1000 })
    .withMessage("La description doit contenir entre 10 et 1000 caractères"),
  body("dateDebut")
    .isISO8601()
    .withMessage("Date de début invalide")
    .custom((value) => {
      const startDate = new Date(value);
      const now = new Date();
      // Allow scheduling from today (more practical for maintenance)
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (startDate < today) {
        throw new Error("La date de début ne peut pas être dans le passé");
      }
      return true;
    }),
  body("dateFinPrevue")
    .isISO8601()
    .withMessage("Date de fin prévue invalide")
    .custom((value, { req }) => {
      const endDate = new Date(value);
      const startDate = new Date(req.body.dateDebut);
      if (endDate <= startDate) {
        throw new Error("La date de fin doit être postérieure à la date de début");
      }
      return true;
    }),
  body("priorite")
    .optional()
    .isIn(["faible", "moyenne", "haute", "urgente"])
    .withMessage("Priorité invalide"),
  body("statut")
    .optional()
    .isIn(["programmee", "en_cours", "terminee", "annulee"])
    .withMessage("Statut invalide"),
  body("notes")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Les notes ne peuvent pas dépasser 2000 caractères"),
  body("technicienId")
    .optional()
    .isMongoId()
    .withMessage("ID de technicien invalide"),
];

const updateMaintenanceValidation = [
  body("ressourceId")
    .optional()
    .isMongoId()
    .withMessage("ID de ressource invalide"),
  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("La description ne peut pas être vide")
    .isLength({ min: 10, max: 1000 })
    .withMessage("La description doit contenir entre 10 et 1000 caractères"),
  body("dateDebut")
    .optional()
    .isISO8601()
    .withMessage("Date de début invalide"),
  body("dateFinPrevue")
    .optional()
    .isISO8601()
    .withMessage("Date de fin prévue invalide"),
  body("priorite")
    .optional()
    .isIn(["faible", "moyenne", "haute", "urgente"])
    .withMessage("Priorité invalide"),
  body("statut")
    .optional()
    .isIn(["programmee", "en_cours", "terminee", "annulee"])
    .withMessage("Statut invalide"),
  body("notes")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Les notes ne peuvent pas dépasser 2000 caractères"),
  body("technicienId")
    .optional()
    .isMongoId()
    .withMessage("ID de technicien invalide"),
];

// Routes - All routes require authentication and admin role
router.use(auth);
router.use(isAdmin);

// GET /api/maintenances - Get all maintenances
router.get("/", getMaintenances);

// GET /api/maintenances/stats - Get maintenance statistics
router.get("/stats", getMaintenanceStats);

// GET /api/maintenances/:id - Get maintenance by ID
router.get("/:id", getMaintenanceById);

// POST /api/maintenances - Create new maintenance
router.post(
  "/",
  createMaintenanceValidation,
  handleValidationErrors,
  createMaintenance
);

// PUT /api/maintenances/:id - Update maintenance
router.put(
  "/:id",
  updateMaintenanceValidation,
  handleValidationErrors,
  updateMaintenance
);

// DELETE /api/maintenances/:id - Delete maintenance
router.delete("/:id", deleteMaintenance);

module.exports = router;
