const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema(
  {
    ressource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ressource",
      required: [true, "La ressource est requise"],
    },
    utilisateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'utilisateur est requis"],
    },
    dateDebut: {
      type: Date,
      required: [true, "La date de début est requise"],
    },
    dateFin: {
      type: Date,
      required: [true, "La date de fin est requise"],
    },
    heureDebut: {
      type: String,
      required: [true, "L'heure de début est requise"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Format d'heure invalide (HH:MM)",
      ],
    },
    heureFin: {
      type: String,
      required: [true, "L'heure de fin est requise"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Format d'heure invalide (HH:MM)",
      ],
    },
    motif: {
      type: String,
      trim: true,
      maxlength: [500, "Le motif ne peut pas dépasser 500 caractères"],
    },
    statut: {
      type: String,
      enum: ["En attente", "Confirmée", "Annulée", "Terminée"],
      default: "En attente",
    },
    participants: {
      type: Number,
      min: [1, "Le nombre de participants doit être d'au moins 1"],
      default: 1,
    },
    commentaires: {
      type: String,
      trim: true,
      maxlength: [
        1000,
        "Les commentaires ne peuvent pas dépasser 1000 caractères",
      ],
    },
    approuvePar: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    dateApprobation: {
      type: Date,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for better performance
reservationSchema.index({ ressource: 1, dateDebut: 1, dateFin: 1 });
reservationSchema.index({ utilisateur: 1 });
reservationSchema.index({ statut: 1 });
reservationSchema.index({ dateDebut: 1, dateFin: 1 });

// Validation: End date should not be before start date
reservationSchema.pre("save", function (next) {
  if (this.dateFin < this.dateDebut) {
    return next(
      new Error("La date de fin ne peut pas être antérieure à la date de début")
    );
  }

  // Check if end time is after start time for same day reservations
  if (this.dateDebut.toDateString() === this.dateFin.toDateString()) {
    const [startHour, startMin] = this.heureDebut.split(":").map(Number);
    const [endHour, endMin] = this.heureFin.split(":").map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    if (endMinutes <= startMinutes) {
      return next(
        new Error("L'heure de fin doit être postérieure à l'heure de début")
      );
    }
  }

  next();
});

// Check for overlapping reservations
reservationSchema.statics.findOverlapping = function (
  ressourceId,
  dateDebut,
  dateFin,
  heureDebut,
  heureFin,
  excludeId = null
) {
  const query = {
    ressource: ressourceId,
    statut: { $in: ["En attente", "Confirmée"] },
    $or: [
      {
        // Date ranges overlap
        dateDebut: { $lte: dateFin },
        dateFin: { $gte: dateDebut },
      },
    ],
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  // Find potentially conflicting reservations first
  return this.find(query).then((reservations) => {
    // Filter by time overlap for same-day reservations
    return reservations.filter((reservation) => {
      const resStart = new Date(reservation.dateDebut);
      const resEnd = new Date(reservation.dateFin);
      const newStart = new Date(dateDebut);
      const newEnd = new Date(dateFin);

      // If dates don't overlap, no conflict
      if (resEnd < newStart || resStart > newEnd) {
        return false;
      }

      // If reservations span multiple days, there's a conflict
      if (
        resStart.toDateString() !== resEnd.toDateString() ||
        newStart.toDateString() !== newEnd.toDateString()
      ) {
        return true;
      }

      // For same-day reservations, check time overlap
      if (resStart.toDateString() === newStart.toDateString()) {
        const [resStartHour, resStartMin] = reservation.heureDebut
          .split(":")
          .map(Number);
        const [resEndHour, resEndMin] = reservation.heureFin
          .split(":")
          .map(Number);
        const [newStartHour, newStartMin] = heureDebut.split(":").map(Number);
        const [newEndHour, newEndMin] = heureFin.split(":").map(Number);

        const resStartMinutes = resStartHour * 60 + resStartMin;
        const resEndMinutes = resEndHour * 60 + resEndMin;
        const newStartMinutes = newStartHour * 60 + newStartMin;
        const newEndMinutes = newEndHour * 60 + newEndMin;

        // Check if time periods overlap
        return !(
          newEndMinutes <= resStartMinutes || newStartMinutes >= resEndMinutes
        );
      }

      return true;
    });
  });
};

// Virtual for duration in hours
reservationSchema.virtual("duration").get(function () {
  const [startHour, startMin] = this.heureDebut.split(":").map(Number);
  const [endHour, endMin] = this.heureFin.split(":").map(Number);

  const startMinutes = startHour * 60 + startMin;
  const endMinutes = endHour * 60 + endMin;

  return (endMinutes - startMinutes) / 60;
});

// Transform the output
reservationSchema.methods.toJSON = function () {
  const reservation = this.toObject();
  reservation.duration = this.duration;
  delete reservation.__v;
  return reservation;
};

module.exports = mongoose.model("Reservation", reservationSchema);
