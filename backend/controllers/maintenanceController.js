const Maintenance = require("../models/Maintenance");
const Ressource = require("../models/Ressource");

// Get all maintenances
const getMaintenances = async (req, res) => {
  try {
    const { statut, priorite, page = 1, limit = 10 } = req.query;

    // Build filter
    const filter = {};
    if (statut) filter.statut = statut;
    if (priorite) filter.priorite = priorite;

    const skip = (page - 1) * limit;

    const maintenances = await Maintenance.find(filter)
      .populate("ressource", "nom type localisation")
      .populate("technicien", "nom prenom email")
      .populate("createdBy", "nom prenom email")
      .sort({ dateDebut: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Maintenance.countDocuments(filter);

    res.json({
      success: true,
      data: maintenances,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get maintenances error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des maintenances",
    });
  }
};

// Get maintenance by ID
const getMaintenanceById = async (req, res) => {
  try {
    const maintenance = await Maintenance.findById(req.params.id)
      .populate("ressource", "nom type localisation capacite")
      .populate("technicien", "nom prenom email telephone")
      .populate("createdBy", "nom prenom email");

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        error: "Maintenance non trouvée",
      });
    }

    res.json({
      success: true,
      data: maintenance,
    });
  } catch (error) {
    console.error("Get maintenance by ID error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération de la maintenance",
    });
  }
};

// Create maintenance
const createMaintenance = async (req, res) => {
  try {
    const {
      ressourceId,
      description,
      dateDebut,
      dateFinPrevue,
      priorite,
      notes,
      technicienId,
    } = req.body;

    // Validate ressource exists
    const ressource = await Ressource.findById(ressourceId);
    if (!ressource) {
      return res.status(404).json({
        success: false,
        error: "Ressource non trouvée",
      });
    }

    // Validate dates
    const debut = new Date(dateDebut);
    const finPrevue = new Date(dateFinPrevue);

    if (debut >= finPrevue) {
      return res.status(400).json({
        success: false,
        error: "La date de fin doit être postérieure à la date de début",
      });
    }

    // Check for overlapping maintenances
    const overlapping = await Maintenance.findOne({
      ressource: ressourceId,
      statut: { $in: ["programmee", "en_cours"] },
      $or: [
        {
          dateDebut: { $lte: debut },
          dateFinPrevue: { $gte: debut },
        },
        {
          dateDebut: { $lte: finPrevue },
          dateFinPrevue: { $gte: finPrevue },
        },
        {
          dateDebut: { $gte: debut },
          dateFinPrevue: { $lte: finPrevue },
        },
      ],
    });

    if (overlapping) {
      return res.status(400).json({
        success: false,
        error:
          "Une maintenance est déjà programmée pour cette ressource sur cette période",
      });
    }

    const maintenanceData = {
      ressource: ressourceId,
      description,
      dateDebut: debut,
      dateFinPrevue: finPrevue,
      priorite: priorite || "moyenne",
      notes,
      createdBy: req.user.id,
    };

    if (technicienId) {
      maintenanceData.technicien = technicienId;
    }

    const maintenance = new Maintenance(maintenanceData);
    await maintenance.save();

    // Populate fields for response
    await maintenance.populate("ressource", "nom type localisation");
    await maintenance.populate("technicien", "nom prenom email");
    await maintenance.populate("createdBy", "nom prenom email");

    res.status(201).json({
      success: true,
      message: "Maintenance créée avec succès",
      data: maintenance,
    });
  } catch (error) {
    console.error("Create maintenance error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la création de la maintenance",
    });
  }
};

// Update maintenance
const updateMaintenance = async (req, res) => {
  try {
    const maintenanceId = req.params.id;
    const updateData = req.body;

    const maintenance = await Maintenance.findById(maintenanceId);
    if (!maintenance) {
      return res.status(404).json({
        success: false,
        error: "Maintenance non trouvée",
      });
    }

    // Validate dates if provided
    if (updateData.dateDebut && updateData.dateFinPrevue) {
      const debut = new Date(updateData.dateDebut);
      const finPrevue = new Date(updateData.dateFinPrevue);

      if (debut >= finPrevue) {
        return res.status(400).json({
          success: false,
          error: "La date de fin doit être postérieure à la date de début",
        });
      }
    }

    // Check for overlapping maintenances if dates are changed
    if (
      updateData.dateDebut ||
      updateData.dateFinPrevue ||
      updateData.ressourceId
    ) {
      const ressourceId = updateData.ressourceId || maintenance.ressource;
      const dateDebut = updateData.dateDebut
        ? new Date(updateData.dateDebut)
        : maintenance.dateDebut;
      const dateFinPrevue = updateData.dateFinPrevue
        ? new Date(updateData.dateFinPrevue)
        : maintenance.dateFinPrevue;

      const overlapping = await Maintenance.findOne({
        _id: { $ne: maintenanceId },
        ressource: ressourceId,
        statut: { $in: ["programmee", "en_cours"] },
        $or: [
          {
            dateDebut: { $lte: dateDebut },
            dateFinPrevue: { $gte: dateDebut },
          },
          {
            dateDebut: { $lte: dateFinPrevue },
            dateFinPrevue: { $gte: dateFinPrevue },
          },
          {
            dateDebut: { $gte: dateDebut },
            dateFinPrevue: { $lte: dateFinPrevue },
          },
        ],
      });

      if (overlapping) {
        return res.status(400).json({
          success: false,
          error:
            "Une maintenance est déjà programmée pour cette ressource sur cette période",
        });
      }
    }

    const updatedMaintenance = await Maintenance.findByIdAndUpdate(
      maintenanceId,
      updateData,
      { new: true, runValidators: true }
    )
      .populate("ressource", "nom type localisation")
      .populate("technicien", "nom prenom email")
      .populate("createdBy", "nom prenom email");

    res.json({
      success: true,
      message: "Maintenance mise à jour avec succès",
      data: updatedMaintenance,
    });
  } catch (error) {
    console.error("Update maintenance error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour de la maintenance",
    });
  }
};

// Delete maintenance
const deleteMaintenance = async (req, res) => {
  try {
    const maintenance = await Maintenance.findById(req.params.id);

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        error: "Maintenance non trouvée",
      });
    }

    // Only allow deletion if maintenance is not in progress
    if (maintenance.statut === "en_cours") {
      return res.status(400).json({
        success: false,
        error: "Impossible de supprimer une maintenance en cours",
      });
    }

    await Maintenance.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Maintenance supprimée avec succès",
    });
  } catch (error) {
    console.error("Delete maintenance error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la suppression de la maintenance",
    });
  }
};

// Get maintenance statistics
const getMaintenanceStats = async (req, res) => {
  try {
    const stats = await Maintenance.aggregate([
      {
        $group: {
          _id: "$statut",
          count: { $sum: 1 },
        },
      },
    ]);

    const priorityStats = await Maintenance.aggregate([
      {
        $match: { statut: { $in: ["programmee", "en_cours"] } },
      },
      {
        $group: {
          _id: "$priorite",
          count: { $sum: 1 },
        },
      },
    ]);

    // Calculate upcoming maintenances (next 7 days)
    const upcoming = await Maintenance.countDocuments({
      statut: "programmee",
      dateDebut: {
        $gte: new Date(),
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    // Calculate overdue maintenances
    const overdue = await Maintenance.countDocuments({
      statut: { $in: ["programmee", "en_cours"] },
      dateFinPrevue: { $lt: new Date() },
    });

    const result = {
      byStatus: {},
      byPriority: {},
      upcoming,
      overdue,
    };

    stats.forEach((stat) => {
      result.byStatus[stat._id] = stat.count;
    });

    priorityStats.forEach((stat) => {
      result.byPriority[stat._id] = stat.count;
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Get maintenance stats error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des statistiques",
    });
  }
};

module.exports = {
  getMaintenances,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance,
  getMaintenanceStats,
};
