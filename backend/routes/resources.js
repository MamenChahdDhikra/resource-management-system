const express = require("express");
const { body } = require("express-validator");
const {
  getResources,
  getResource,
  createResource,
  updateResource,
  deleteResource,
  getAvailableResources,
  getPublicResources,
} = require("../controllers/resourceController");
const { auth, isAdmin } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");

const router = express.Router();

// Validation rules
const createResourceValidation = [
  body("nom")
    .trim()
    .notEmpty()
    .withMessage("Le nom de la ressource est requis")
    .isLength({ min: 2, max: 100 })
    .withMessage("Le nom doit contenir entre 2 et 100 caractères"),
  body("type")
    .isIn(["Salle", "Equipement"])
    .withMessage("Type de ressource invalide"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("La description ne peut pas dépasser 500 caractères"),
  body("capacite")
    .if(body("type").equals("Salle"))
    .isInt({ min: 1, max: 1000 })
    .withMessage("La capacité doit être un nombre entre 1 et 1000"),
  body("localisation")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("La localisation ne peut pas dépasser 200 caractères"),
  body("etat")
    .if(body("type").equals("Equipement"))
    .isIn(["Bon", "Moyen", "Mauvais", "En maintenance"])
    .withMessage("État d'équipement invalide"),
  body("marque")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("La marque ne peut pas dépasser 100 caractères"),
  body("modele")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Le modèle ne peut pas dépasser 100 caractères"),
  body("numeroSerie")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Le numéro de série ne peut pas dépasser 100 caractères"),
  body("statut")
    .optional()
    .isIn(["Disponible", "Occupé", "Maintenance", "Hors service"])
    .withMessage("Statut invalide"),
  body("equipements")
    .optional()
    .isArray()
    .withMessage("Les équipements doivent être un tableau"),
  body("equipements.*")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Chaque équipement doit contenir entre 1 et 100 caractères"),
];

const updateResourceValidation = [
  body("nom")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Le nom doit contenir entre 2 et 100 caractères"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("La description ne peut pas dépasser 500 caractères"),
  body("capacite")
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage("La capacité doit être un nombre entre 1 et 1000"),
  body("localisation")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("La localisation ne peut pas dépasser 200 caractères"),
  body("etat")
    .optional()
    .isIn(["Bon", "Moyen", "Mauvais", "En maintenance"])
    .withMessage("État d'équipement invalide"),
  body("marque")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("La marque ne peut pas dépasser 100 caractères"),
  body("modele")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Le modèle ne peut pas dépasser 100 caractères"),
  body("numeroSerie")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Le numéro de série ne peut pas dépasser 100 caractères"),
  body("statut")
    .optional()
    .isIn(["Disponible", "Occupé", "Maintenance", "Hors service"])
    .withMessage("Statut invalide"),
  body("equipements")
    .optional()
    .isArray()
    .withMessage("Les équipements doivent être un tableau"),
  body("equipements.*")
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Chaque équipement doit contenir entre 1 et 100 caractères"),
];

// Routes
router.get("/public", getPublicResources);
router.get("/available", auth, getAvailableResources);
router.get("/", auth, getResources);
router.get("/:id", auth, getResource);
router.post(
  "/",
  auth,
  isAdmin,
  createResourceValidation,
  handleValidationErrors,
  createResource
);
router.put(
  "/:id",
  auth,
  isAdmin,
  updateResourceValidation,
  handleValidationErrors,
  updateResource
);
router.delete("/:id", auth, isAdmin, deleteResource);

module.exports = router;
