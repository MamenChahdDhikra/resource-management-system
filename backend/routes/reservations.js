const express = require("express");
const { body } = require("express-validator");
const {
  getReservations,
  getReservation,
  createReservation,
  updateReservation,
  cancelReservation,
  getMyReservations,
} = require("../controllers/reservationController");
const { auth, isAdmin } = require("../middleware/auth");
const { handleValidationErrors } = require("../middleware/validation");

const router = express.Router();

// Validation rules
const createReservationValidation = [
  body("ressource").isMongoId().withMessage("ID de ressource invalide"),
  body("dateDebut")
    .isISO8601()
    .withMessage("Date de début invalide")
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      if (date < now) {
        throw new Error("La date de début ne peut pas être dans le passé");
      }
      return true;
    }),
  body("dateFin")
    .isISO8601()
    .withMessage("Date de fin invalide")
    .custom((value, { req }) => {
      const startDate = new Date(req.body.dateDebut);
      const endDate = new Date(value);
      if (endDate < startDate) {
        throw new Error(
          "La date de fin ne peut pas être antérieure à la date de début"
        );
      }
      return true;
    }),
  body("heureDebut")
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Format d'heure de début invalide (HH:MM)"),
  body("heureFin")
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Format d'heure de fin invalide (HH:MM)")
    .custom((value, { req }) => {
      const [startHour, startMin] = req.body.heureDebut.split(":").map(Number);
      const [endHour, endMin] = value.split(":").map(Number);

      const startMinutes = startHour * 60 + startMin;
      const endMinutes = endHour * 60 + endMin;

      // Allow overnight reservations for multi-day reservations
      const startDate = new Date(req.body.dateDebut);
      const endDate = new Date(req.body.dateFin);

      if (
        startDate.toDateString() === endDate.toDateString() &&
        endMinutes <= startMinutes
      ) {
        throw new Error(
          "L'heure de fin doit être postérieure à l'heure de début pour les réservations d'une journée"
        );
      }
      return true;
    }),
  body("motif")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Le motif ne peut pas dépasser 500 caractères"),
  body("participants")
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage("Le nombre de participants doit être entre 1 et 1000"),
  body("commentaires")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Les commentaires ne peuvent pas dépasser 1000 caractères"),
];

const updateReservationValidation = [
  body("dateDebut")
    .optional()
    .isISO8601()
    .withMessage("Date de début invalide"),
  body("dateFin").optional().isISO8601().withMessage("Date de fin invalide"),
  body("heureDebut")
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Format d'heure de début invalide (HH:MM)"),
  body("heureFin")
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Format d'heure de fin invalide (HH:MM)"),
  body("motif")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Le motif ne peut pas dépasser 500 caractères"),
  body("participants")
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage("Le nombre de participants doit être entre 1 et 1000"),
  body("commentaires")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Les commentaires ne peuvent pas dépasser 1000 caractères"),
  body("statut")
    .optional()
    .isIn(["En attente", "Confirmée", "Annulée", "Terminée"])
    .withMessage("Statut de réservation invalide"),
];

// Routes
router.get("/", auth, getReservations);
router.get("/my-reservations", auth, getMyReservations);
router.get("/:id", auth, getReservation);
router.post(
  "/",
  auth,
  createReservationValidation,
  handleValidationErrors,
  createReservation
);
router.put(
  "/:id",
  auth,
  updateReservationValidation,
  handleValidationErrors,
  updateReservation
);
router.delete("/:id", auth, cancelReservation);

module.exports = router;
