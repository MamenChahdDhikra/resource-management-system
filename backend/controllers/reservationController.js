const Reservation = require("../models/Reservation");
const Ressource = require("../models/Ressource");

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private
const getReservations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      statut,
      ressource,
      utilisateur,
      dateDebut,
      dateFin,
    } = req.query;

    // Build query based on user role
    let query = {};

    // If not admin, only show user's own reservations
    if (req.user.role !== "admin") {
      query.utilisateur = req.user.id;
    } else {
      // Admin can filter by user
      if (utilisateur) {
        query.utilisateur = utilisateur;
      }
    }

    // Add other filters
    if (statut) {
      query.statut = statut;
    }

    if (ressource) {
      query.ressource = ressource;
    }

    if (dateDebut || dateFin) {
      query.dateDebut = {};
      if (dateDebut) {
        query.dateDebut.$gte = new Date(dateDebut);
      }
      if (dateFin) {
        query.dateDebut.$lte = new Date(dateFin);
      }
    }

    // Execute query with pagination
    const reservations = await Reservation.find(query)
      .populate("ressource", "nom type capacite localisation")
      .populate("utilisateur", "nom prenom email role")
      .populate("approuvePar", "nom prenom email")
      .sort({ dateDebut: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get total count
    const total = await Reservation.countDocuments(query);

    res.json({
      success: true,
      count: reservations.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
      data: reservations,
    });
  } catch (error) {
    console.error("Get reservations error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération des réservations",
    });
  }
};

// @desc    Get single reservation
// @route   GET /api/reservations/:id
// @access  Private
const getReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate("ressource", "nom type capacite localisation")
      .populate("utilisateur", "nom prenom email role")
      .populate("approuvePar", "nom prenom email");

    if (!reservation) {
      return res.status(404).json({
        success: false,
        error: "Réservation non trouvée",
      });
    }

    // Check if user can access this reservation
    if (
      req.user.role !== "admin" &&
      reservation.utilisateur._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        error: "Accès non autorisé à cette réservation",
      });
    }

    res.json({
      success: true,
      data: reservation,
    });
  } catch (error) {
    console.error("Get reservation error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération de la réservation",
    });
  }
};

// @desc    Create new reservation
// @route   POST /api/reservations
// @access  Private
const createReservation = async (req, res) => {
  try {
    const {
      ressource,
      dateDebut,
      dateFin,
      heureDebut,
      heureFin,
      motif,
      participants,
      commentaires,
    } = req.body;

    // Validate required fields
    if (!ressource || !dateDebut || !dateFin || !heureDebut || !heureFin) {
      return res.status(400).json({
        success: false,
        error: "Tous les champs obligatoires doivent être remplis",
      });
    }

    // Check if resource exists and is available
    const resource = await Ressource.findById(ressource);
    if (!resource || !resource.isActive) {
      return res.status(404).json({
        success: false,
        error: "Ressource non trouvée ou indisponible",
      });
    }

    if (resource.statut !== "Disponible") {
      return res.status(400).json({
        success: false,
        error: "Ressource actuellement indisponible",
      });
    }

    // Validate dates
    const startDate = new Date(dateDebut);
    const endDate = new Date(dateFin);
    const now = new Date();

    if (startDate < now) {
      return res.status(400).json({
        success: false,
        error: "La date de début ne peut pas être dans le passé",
      });
    }

    if (endDate < startDate) {
      return res.status(400).json({
        success: false,
        error: "La date de fin doit être postérieure à la date de début",
      });
    }

    // Check for conflicting reservations
    const conflictingReservations = await Reservation.findOverlapping(
      ressource,
      startDate,
      endDate,
      heureDebut,
      heureFin
    );

    if (conflictingReservations.length > 0) {
      return res.status(400).json({
        success: false,
        error: "La ressource est déjà réservée pour cette période",
      });
    }

    // Validate participants count for rooms
    if (resource.type === "Salle" && participants > resource.capacite) {
      return res.status(400).json({
        success: false,
        error: `Le nombre de participants (${participants}) dépasse la capacité de la salle (${resource.capacite})`,
      });
    }

    // Create reservation
    const reservation = await Reservation.create({
      ressource,
      utilisateur: req.user.id,
      dateDebut: startDate,
      dateFin: endDate,
      heureDebut,
      heureFin,
      motif: motif?.trim(),
      participants: participants || 1,
      commentaires: commentaires?.trim(),
      statut: "En attente", // All reservations start as pending
    });

    // Populate the created reservation
    await reservation.populate([
      { path: "ressource", select: "nom type capacite localisation" },
      { path: "utilisateur", select: "nom prenom email role" },
    ]);

    res.status(201).json({
      success: true,
      message: "Réservation créée avec succès",
      data: reservation,
    });
  } catch (error) {
    console.error("Create reservation error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la création de la réservation",
    });
  }
};

// @desc    Update reservation
// @route   PUT /api/reservations/:id
// @access  Private
const updateReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        error: "Réservation non trouvée",
      });
    }

    // Check permissions
    const isOwner = reservation.utilisateur.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: "Accès non autorisé",
      });
    }

    // Can't update completed or cancelled reservations
    if (reservation.statut === "Terminée" || reservation.statut === "Annulée") {
      return res.status(400).json({
        success: false,
        error: "Impossible de modifier une réservation terminée ou annulée",
      });
    }

    const {
      dateDebut,
      dateFin,
      heureDebut,
      heureFin,
      motif,
      participants,
      commentaires,
      statut,
    } = req.body;

    const updateData = { updatedAt: Date.now() };

    // Only allow certain updates based on role
    if (isOwner && !isAdmin) {
      // Regular users can only update certain fields if reservation is pending
      if (reservation.statut === "En attente") {
        if (dateDebut) updateData.dateDebut = new Date(dateDebut);
        if (dateFin) updateData.dateFin = new Date(dateFin);
        if (heureDebut) updateData.heureDebut = heureDebut;
        if (heureFin) updateData.heureFin = heureFin;
        if (motif !== undefined) updateData.motif = motif.trim();
        if (participants) updateData.participants = participants;
        if (commentaires !== undefined)
          updateData.commentaires = commentaires.trim();
      } else {
        // Can only update comments for confirmed reservations
        if (commentaires !== undefined)
          updateData.commentaires = commentaires.trim();
      }
    } else if (isAdmin) {
      // Admin can update everything including status
      if (dateDebut) updateData.dateDebut = new Date(dateDebut);
      if (dateFin) updateData.dateFin = new Date(dateFin);
      if (heureDebut) updateData.heureDebut = heureDebut;
      if (heureFin) updateData.heureFin = heureFin;
      if (motif !== undefined) updateData.motif = motif.trim();
      if (participants) updateData.participants = participants;
      if (commentaires !== undefined)
        updateData.commentaires = commentaires.trim();

      if (statut && statut !== reservation.statut) {
        updateData.statut = statut;
        if (statut === "Confirmée") {
          updateData.approuvePar = req.user.id;
          updateData.dateApprobation = new Date();
        }
      }
    }

    // If dates are being changed, check for conflicts
    if (
      updateData.dateDebut ||
      updateData.dateFin ||
      updateData.heureDebut ||
      updateData.heureFin
    ) {
      const checkStartDate = updateData.dateDebut || reservation.dateDebut;
      const checkEndDate = updateData.dateFin || reservation.dateFin;
      const checkStartTime = updateData.heureDebut || reservation.heureDebut;
      const checkEndTime = updateData.heureFin || reservation.heureFin;

      const conflictingReservations = await Reservation.findOverlapping(
        reservation.ressource,
        checkStartDate,
        checkEndDate,
        checkStartTime,
        checkEndTime,
        reservation._id
      );

      if (conflictingReservations.length > 0) {
        return res.status(400).json({
          success: false,
          error: "La ressource est déjà réservée pour cette nouvelle période",
        });
      }
    }

    const updatedReservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    ).populate([
      { path: "ressource", select: "nom type capacite localisation" },
      { path: "utilisateur", select: "nom prenom email role" },
      { path: "approuvePar", select: "nom prenom email" },
    ]);

    res.json({
      success: true,
      message: "Réservation mise à jour avec succès",
      data: updatedReservation,
    });
  } catch (error) {
    console.error("Update reservation error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la mise à jour de la réservation",
    });
  }
};

// @desc    Cancel reservation
// @route   DELETE /api/reservations/:id
// @access  Private
const cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        error: "Réservation non trouvée",
      });
    }

    // Check permissions
    const isOwner = reservation.utilisateur.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        error: "Accès non autorisé",
      });
    }

    // Can't cancel completed reservations
    if (reservation.statut === "Terminée") {
      return res.status(400).json({
        success: false,
        error: "Impossible d'annuler une réservation terminée",
      });
    }

    // Can't cancel already cancelled reservations
    if (reservation.statut === "Annulée") {
      return res.status(400).json({
        success: false,
        error: "Réservation déjà annulée",
      });
    }

    // Update reservation status to cancelled
    await Reservation.findByIdAndUpdate(req.params.id, {
      statut: "Annulée",
      updatedAt: Date.now(),
    });

    res.json({
      success: true,
      message: "Réservation annulée avec succès",
    });
  } catch (error) {
    console.error("Cancel reservation error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de l'annulation de la réservation",
    });
  }
};

// @desc    Get user's reservations
// @route   GET /api/reservations/my-reservations
// @access  Private
const getMyReservations = async (req, res) => {
  try {
    const { page = 1, limit = 10, statut } = req.query;

    let query = { utilisateur: req.user.id };

    if (statut) {
      query.statut = statut;
    }

    const reservations = await Reservation.find(query)
      .populate("ressource", "nom type capacite localisation")
      .sort({ dateDebut: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Reservation.countDocuments(query);

    res.json({
      success: true,
      count: reservations.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
      data: reservations,
    });
  } catch (error) {
    console.error("Get my reservations error:", error);
    res.status(500).json({
      success: false,
      error: "Erreur lors de la récupération de vos réservations",
    });
  }
};

module.exports = {
  getReservations,
  getReservation,
  createReservation,
  updateReservation,
  cancelReservation,
  getMyReservations,
};
