const mongoose = require("mongoose");

const maintenanceSchema = new mongoose.Schema(
  {
    ressource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ressource",
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    dateDebut: {
      type: Date,
      required: true,
    },
    dateFinPrevue: {
      type: Date,
      required: true,
    },
    dateFinReelle: {
      type: Date,
    },
    priorite: {
      type: String,
      enum: ["faible", "moyenne", "haute", "urgente"],
      default: "moyenne",
    },
    statut: {
      type: String,
      enum: ["programmee", "en_cours", "terminee", "annulee"],
      default: "programmee",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour les recherches
maintenanceSchema.index({ ressource: 1, dateDebut: 1 });
maintenanceSchema.index({ statut: 1 });
maintenanceSchema.index({ priorite: 1 });
maintenanceSchema.index({ createdBy: 1 });

// Virtuel pour la durée
maintenanceSchema.virtual("duree").get(function () {
  if (this.dateFinReelle) {
    return Math.ceil(
      (this.dateFinReelle - this.dateDebut) / (1000 * 60 * 60 * 24)
    );
  } else if (this.dateFinPrevue) {
    return Math.ceil(
      (this.dateFinPrevue - this.dateDebut) / (1000 * 60 * 60 * 24)
    );
  }
  return 0;
});

// Middleware pour mettre à jour dateFinReelle quand statut devient 'terminee'
maintenanceSchema.pre("save", function (next) {
  if (
    this.isModified("statut") &&
    this.statut === "terminee" &&
    !this.dateFinReelle
  ) {
    this.dateFinReelle = new Date();
  }
  next();
});

module.exports = mongoose.model("Maintenance", maintenanceSchema);
