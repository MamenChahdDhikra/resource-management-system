const Ressource = require("../models/Ressource");
const Reservation = require("../models/Reservation");

// @desc    Get all resources
// @route   GET /api/resources
// @access  Private
const getResources = async (req, res) => {
  try {
    const {
      type,
      statut,
      page = 1,
      limit = 10,
      sort = "nom",
      search,
    } = req.query;

    // Build query
    let query = { isActive: true };

    if (type) {
      query.type = type;
    }

    if (statut) {
      query.statut = statut;
    }

    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { localisation: { $regex: search, $options: "i" } },
      ];
    }

    // Execute query with pagination
    const resources = await Ressource.find(query)
      .populate("createdBy", "nom prenom email")
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count for pagination
    const total = await Ressource.countDocuments(query);

    res.json({
      success: true,
      count: resources.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
      data: resources,
    });
  } catch (error) {
    console.error("Get resources error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des ressources",
    });
  }
};

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Private
const getResource = async (req, res) => {
  try {
    const resource = await Ressource.findById(req.params.id).populate(
      "createdBy",
      "nom prenom email"
    );

    if (!resource) {
      return res.status(404).json({
        success: false,
        error: "Ressource non trouvée",
      });
    }

    res.json({
      success: true,
      data: resource,
    });
  } catch (error) {
    console.error("Get resource error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération de la ressource",
    });
  }
};

// @desc    Create new resource
// @route   POST /api/resources
// @access  Private (Admin only)
const createResource = async (req, res) => {
  try {
    const {
      nom,
      type,
      description,
      capacite,
      localisation,
      equipements,
      etat,
      marque,
      modele,
      numeroSerie,
      statut,
    } = req.body;

    // Validate required fields based on type
    if (type === "Salle" && !capacite) {
      return res.status(400).json({
        success: false,
        error: "La capacité est requise pour les salles",
      });
    }

    if (type === "Equipement" && !etat) {
      return res.status(400).json({
        success: false,
        error: "L'état est requis pour les équipements",
      });
    }

    // Check if resource with same name already exists
    const existingResource = await Ressource.findOne({
      nom: nom.trim(),
      type,
      isActive: true,
    });

    if (existingResource) {
      return res.status(400).json({
        success: false,
        error: `Une ${type.toLowerCase()} avec ce nom existe déjà`,
      });
    }

    // Create resource data
    const resourceData = {
      nom: nom.trim(),
      type,
      description: description?.trim(),
      localisation: localisation?.trim(),
      statut: statut || "Disponible",
      createdBy: req.user.id,
    };

    // Add type-specific fields
    if (type === "Salle") {
      resourceData.capacite = capacite;
      if (equipements && Array.isArray(equipements)) {
        resourceData.equipements = equipements
          .map((eq) => eq.trim())
          .filter(Boolean);
      }
    } else if (type === "Equipement") {
      resourceData.etat = etat;
      resourceData.marque = marque?.trim();
      resourceData.modele = modele?.trim();
      resourceData.numeroSerie = numeroSerie?.trim();
    }

    const resource = await Ressource.create(resourceData);

    // Populate the created resource
    await resource.populate("createdBy", "nom prenom email");

    res.status(201).json({
      success: true,
      message: "Ressource créée avec succès",
      data: resource,
    });
  } catch (error) {
    console.error("Create resource error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la création de la ressource",
    });
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private (Admin only)
const updateResource = async (req, res) => {
  try {
    const resource = await Ressource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        error: "Ressource non trouvée",
      });
    }

    const {
      nom,
      description,
      capacite,
      localisation,
      equipements,
      etat,
      marque,
      modele,
      numeroSerie,
      statut,
    } = req.body;

    // Update fields
    const updateData = {
      updatedAt: Date.now(),
    };

    if (nom) updateData.nom = nom.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (localisation !== undefined)
      updateData.localisation = localisation.trim();
    if (statut) updateData.statut = statut;

    // Type-specific updates
    if (resource.type === "Salle") {
      if (capacite) updateData.capacite = capacite;
      if (equipements !== undefined) {
        updateData.equipements = Array.isArray(equipements)
          ? equipements.map((eq) => eq.trim()).filter(Boolean)
          : [];
      }
    } else if (resource.type === "Equipement") {
      if (etat) updateData.etat = etat;
      if (marque !== undefined) updateData.marque = marque.trim();
      if (modele !== undefined) updateData.modele = modele.trim();
      if (numeroSerie !== undefined)
        updateData.numeroSerie = numeroSerie.trim();
    }

    const updatedResource = await Ressource.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    ).populate("createdBy", "nom prenom email");

    res.json({
      success: true,
      message: "Ressource mise à jour avec succès",
      data: updatedResource,
    });
  } catch (error) {
    console.error("Update resource error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour de la ressource",
    });
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private (Admin only)
const deleteResource = async (req, res) => {
  try {
    const resource = await Ressource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        error: "Ressource non trouvée",
      });
    }

    // Check if resource has active reservations
    const activeReservations = await Reservation.find({
      ressource: req.params.id,
      statut: { $in: ["En attente", "Confirmée"] },
      dateFin: { $gte: new Date() },
    });

    if (activeReservations.length > 0) {
      return res.status(400).json({
        success: false,
        error:
          "Impossible de supprimer une ressource avec des réservations actives",
      });
    }

    // Soft delete (mark as inactive)
    await Ressource.findByIdAndUpdate(req.params.id, {
      isActive: false,
      updatedAt: Date.now(),
    });

    res.json({
      success: true,
      message: "Ressource supprimée avec succès",
    });
  } catch (error) {
    console.error("Delete resource error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la suppression de la ressource",
    });
  }
};

// @desc    Get available resources for a specific time period
// @route   GET /api/resources/available
// @access  Private
const getAvailableResources = async (req, res) => {
  try {
    const { dateDebut, dateFin, heureDebut, heureFin, type } = req.query;

    if (!dateDebut || !dateFin || !heureDebut || !heureFin) {
      return res.status(400).json({
        success: false,
        error: "Date et heure de début et fin requises",
      });
    }

    // Build base query
    let query = {
      isActive: true,
      statut: "Disponible",
    };

    if (type) {
      query.type = type;
    }

    // Get all resources
    const allResources = await Ressource.find(query);

    // Check which resources are available during the requested time
    const availableResources = [];

    for (const resource of allResources) {
      const overlappingReservations = await Reservation.findOverlapping(
        resource._id,
        new Date(dateDebut),
        new Date(dateFin),
        heureDebut,
        heureFin
      );

      if (overlappingReservations.length === 0) {
        availableResources.push(resource);
      }
    }

    res.json({
      success: true,
      count: availableResources.length,
      data: availableResources,
    });
  } catch (error) {
    console.error("Get available resources error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la recherche des ressources disponibles",
    });
  }
};

// @desc    Get all resources (public access)
// @route   GET /api/resources/public
// @access  Public
const getPublicResources = async (req, res) => {
  try {
    const { type, page = 1, limit = 50, sort = "nom", search } = req.query;

    // Build query
    let query = { isActive: true, statut: "Disponible" };

    if (type) {
      query.type = type;
    }

    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { localisation: { $regex: search, $options: "i" } },
      ];
    }

    // Execute query with pagination
    const options = {
      limit: parseInt(limit),
      skip: (parseInt(page) - 1) * parseInt(limit),
      sort: { [sort]: 1 },
    };

    const resources = await Ressource.find(query, null, options)
      .select(
        "nom type description capacite localisation statut etat marque modele equipements"
      )
      .lean();

    const total = await Ressource.countDocuments(query);

    res.json({
      success: true,
      data: resources,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Error fetching public resources:", error);
    res.status(500).json({
      success: false,
      error: "Erreur serveur lors de la récupération des ressources",
    });
  }
};

module.exports = {
  getResources,
  getResource,
  createResource,
  updateResource,
  deleteResource,
  getAvailableResources,
  getPublicResources,
};
