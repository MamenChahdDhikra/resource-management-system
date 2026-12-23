const mongoose = require("mongoose");

const ressourceSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, "Le nom de la ressource est requis"],
      trim: true,
    },
    type: {
      type: String,
      required: [true, "Le type de ressource est requis"],
      enum: ["Salle", "Equipement"],
      default: "Salle",
    },
    description: {
      type: String,
      trim: true,
    },
    // Fields specific to Salle
    capacite: {
      type: Number,
      min: [1, "La capacité doit être d'au moins 1"],
      required: function () {
        return this.type === "Salle";
      },
    },
    localisation: {
      type: String,
      trim: true,
    },
    equipements: [
      {
        type: String,
        trim: true,
      },
    ],
    // Fields specific to Equipement
    etat: {
      type: String,
      enum: ["Bon", "Moyen", "Mauvais", "En maintenance"],
      default: "Bon",
      required: function () {
        return this.type === "Equipement";
      },
    },
    marque: {
      type: String,
      trim: true,
    },
    modele: {
      type: String,
      trim: true,
    },
    numeroSerie: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    // Common fields
    statut: {
      type: String,
      enum: ["Disponible", "Occupé", "Maintenance", "Hors service"],
      default: "Disponible",
    },
    image: {
      type: String, // URL or path to image
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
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
ressourceSchema.index({ type: 1 });
ressourceSchema.index({ statut: 1 });
ressourceSchema.index({ nom: "text", description: "text" });

// Virtual for availability check
ressourceSchema.virtual("isAvailable").get(function () {
  return this.statut === "Disponible" && this.isActive;
});

// Transform the output
ressourceSchema.methods.toJSON = function () {
  const ressource = this.toObject();
  ressource.isAvailable = this.isAvailable;
  delete ressource.__v;
  return ressource;
};

module.exports = mongoose.model("Ressource", ressourceSchema);
