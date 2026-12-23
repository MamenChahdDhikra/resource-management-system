// maintenance.js - Maintenance management functionality

let maintenances = [];
let resources = [];
let currentEditingMaintenance = null;
let maintenanceToDelete = null;

// DOM elements
const loadingSpinner = document.getElementById("loadingSpinner");
const messageContainer = document.getElementById("messageContainer");
const maintenanceTableBody = document.getElementById("maintenanceTableBody");
const maintenanceModal = document.getElementById("maintenanceModal");
const maintenanceForm = document.getElementById("maintenanceForm");
const confirmDeleteModal = document.getElementById("confirmDeleteModal");

// Stats elements
const activeMaintenanceCount = document.getElementById(
  "activeMaintenanceCount"
);
const completedMaintenanceCount = document.getElementById(
  "completedMaintenanceCount"
);
const scheduledMaintenanceCount = document.getElementById(
  "scheduledMaintenanceCount"
);

// Initialize page
document.addEventListener("DOMContentLoaded", function () {
  console.log("DEBUG: DOM loaded, starting initialization...");
  console.log("DEBUG: api object available:", typeof api !== 'undefined');

  // Add a small delay to ensure everything is fully loaded
  setTimeout(() => {
    console.log("DEBUG: Starting delayed auth check...");
    
    // Check auth first and only proceed if successful
    if (checkAuth()) {
      console.log("DEBUG: Auth check passed, loading page content...");
      loadMaintenances();
      loadResources();
      loadMaintenanceStats();
      setupEventListeners();
    } else {
      console.log("DEBUG: Auth check failed, stopping initialization");
    }
  }, 100); // Small delay to ensure scripts are fully loaded
});

// Check authentication and admin role
function checkAuth() {
  console.log("DEBUG: Checking auth...");
  console.log("DEBUG: api object exists:", typeof api !== 'undefined');
  console.log("DEBUG: api.isAuthenticated exists:", typeof api?.isAuthenticated === 'function');
  console.log("DEBUG: api.getUserRole exists:", typeof api?.getUserRole === 'function');

  // Check localStorage directly first
  const token = localStorage.getItem('token');
  const storedRole = localStorage.getItem('userRole');
  const userData = localStorage.getItem('userData');
  console.log("DEBUG: localStorage token:", token ? 'exists' : 'missing');
  console.log("DEBUG: localStorage userRole:", storedRole);
  console.log("DEBUG: localStorage userData:", userData ? 'exists' : 'missing');

  // Use API functions for authentication check
  if (!api.isAuthenticated()) {
    console.log("DEBUG: Not authenticated, redirecting...");
    showMessage(
      "Aucun token d'authentification trouvé. Redirection vers la page de connexion...",
      "error"
    );
    setTimeout(() => {
      window.location.href = "index.html";
    }, 3000);
    return false;
  }

  const userRole = api.getUserRole();
  console.log("DEBUG: User role from api.getUserRole():", userRole);
  console.log("DEBUG: User role type:", typeof userRole);
  console.log("DEBUG: User role === 'admin':", userRole === "admin");

  if (userRole !== "admin") {
    console.log("DEBUG: User is not admin, role:", userRole);
    console.log("DEBUG: Exact comparison:", `"${userRole}" !== "admin"`);
    showMessage(
      "Accès non autorisé. Vous devez être administrateur. Rôle actuel: " +
        (userRole || "non défini"),
      "error"
    );
    setTimeout(() => {
      window.location.href = "index.html";
    }, 3000);
    return false;
  }

  console.log("DEBUG: Auth check passed!");
  return true;
}

// Setup event listeners
function setupEventListeners() {
  maintenanceForm.addEventListener("submit", handleMaintenanceSubmit);
}

// Load maintenances
async function loadMaintenances() {
  try {
    console.log("DEBUG: Loading maintenances...");
    showLoading(true);
    const response = await api.maintenance.getAll();
    console.log("DEBUG: Maintenances response:", response);

    if (response.success) {
      maintenances = response.data;
      renderMaintenanceTable();
      console.log("DEBUG: Maintenances loaded successfully");
    } else {
      console.log("DEBUG: Maintenances loading failed:", response.error);
      showMessage(
        "Erreur lors du chargement des maintenances: " + response.error,
        "error"
      );
    }
  } catch (error) {
    console.error("DEBUG: Error loading maintenances:", error);
    showMessage(
      "Erreur lors du chargement des maintenances: " + error.message,
      "error"
    );
  } finally {
    showLoading(false);
  }
}

// Load resources for dropdown
async function loadResources() {
  try {
    const response = await api.resources.getAll();

    if (response.success) {
      resources = response.data;
      populateResourceDropdown();
    }
  } catch (error) {
    console.error("Error loading resources:", error);
  }
}

// Load maintenance statistics
async function loadMaintenanceStats() {
  try {
    console.log("DEBUG: Loading maintenance stats...");
    const response = await api.maintenance.getStats();
    console.log("DEBUG: Stats response:", response);

    if (response.success) {
      const stats = response.data;
      activeMaintenanceCount.textContent = stats.byStatus.en_cours || 0;
      completedMaintenanceCount.textContent = stats.byStatus.terminee || 0;
      scheduledMaintenanceCount.textContent = stats.byStatus.programmee || 0;
      console.log("DEBUG: Stats loaded successfully");
    } else {
      console.log("DEBUG: Stats loading failed:", response.error);
    }
  } catch (error) {
    console.error("DEBUG: Error loading stats:", error);
  }
}

// Populate resource dropdown
function populateResourceDropdown() {
  const select = document.getElementById("ressourceId");
  select.innerHTML = '<option value="">Sélectionner une ressource...</option>';

  resources.forEach((resource) => {
    const option = document.createElement("option");
    option.value = resource._id;
    option.textContent = `${resource.nom} (${resource.type} - ${resource.localisation})`;
    select.appendChild(option);
  });
}

// Render maintenance table
function renderMaintenanceTable() {
  if (!maintenanceTableBody) {
    console.error("DEBUG: maintenanceTableBody element not found");
    return;
  }

  if (!maintenances || maintenances.length === 0) {
    maintenanceTableBody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center">Aucune maintenance trouvée</td>
      </tr>
    `;
    return;
  }

  maintenanceTableBody.innerHTML = maintenances
    .map(
      (maintenance) => `
    <tr>
      <td>${maintenance.ressource?.nom || "N/A"}</td>
      <td>${maintenance.description}</td>
      <td>${new Date(maintenance.dateDebut).toLocaleDateString("fr-FR")}</td>
      <td>${new Date(maintenance.dateFinPrevue).toLocaleDateString(
        "fr-FR"
      )}</td>
      <td>
        <span class="priority-${maintenance.priorite}">${
        maintenance.priorite
      }</span>
      </td>
      <td>
        <span class="status-${maintenance.statut}">${maintenance.statut}</span>
      </td>
      <td>
        <button onclick="editMaintenance('${
          maintenance._id
        }')" class="btn btn-sm btn-primary">
          <i class="fas fa-edit"></i>
        </button>
        <button onclick="showDeleteConfirmation('${
          maintenance._id
        }')" class="btn btn-sm btn-danger">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `
    )
    .join("");
}

// Show add maintenance form
function showAddMaintenanceForm() {
  currentEditingMaintenance = null;
  document.getElementById("modalTitle").innerHTML =
    '<i class="fas fa-plus"></i> Ajouter une maintenance';
  document.getElementById("maintenanceId").value = "";
  maintenanceForm.reset();

  // Set default dates
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  document.getElementById("dateDebut").value = formatDateTimeLocal(tomorrow);
  document.getElementById("dateFinPrevue").value =
    formatDateTimeLocal(nextWeek);

  maintenanceModal.style.display = "flex";
}

// Edit maintenance
function editMaintenance(id) {
  const maintenance = maintenances.find((m) => m._id === id);
  if (!maintenance) {
    showMessage("Maintenance non trouvée", "error");
    return;
  }

  currentEditingMaintenance = maintenance;
  document.getElementById("modalTitle").innerHTML =
    '<i class="fas fa-edit"></i> Modifier la maintenance';
  document.getElementById("maintenanceId").value = maintenance._id;

  // Populate form
  document.getElementById("ressourceId").value =
    maintenance.ressource?._id || "";
  document.getElementById("description").value = maintenance.description;
  document.getElementById("dateDebut").value = formatDateTimeLocal(
    new Date(maintenance.dateDebut)
  );
  document.getElementById("dateFinPrevue").value = formatDateTimeLocal(
    new Date(maintenance.dateFinPrevue)
  );
  document.getElementById("priorite").value = maintenance.priorite;
  document.getElementById("statut").value = maintenance.statut;
  document.getElementById("notes").value = maintenance.notes || "";

  maintenanceModal.style.display = "flex";
}

// Handle maintenance form submission
async function handleMaintenanceSubmit(e) {
  e.preventDefault();

  try {
    showLoading(true);

    const formData = new FormData(maintenanceForm);
    
    // Convert datetime-local format to ISO string
    const dateDebutValue = formData.get("dateDebut");
    const dateFinPrevueValue = formData.get("dateFinPrevue");
    
    const maintenanceData = {
      ressourceId: formData.get("ressourceId"),
      description: formData.get("description"),
      dateDebut: dateDebutValue ? new Date(dateDebutValue).toISOString() : null,
      dateFinPrevue: dateFinPrevueValue ? new Date(dateFinPrevueValue).toISOString() : null,
      priorite: formData.get("priorite"),
      statut: formData.get("statut"),
      notes: formData.get("notes"),
    };

    console.log("DEBUG: Raw form data:");
    console.log("- dateDebut raw:", dateDebutValue);
    console.log("- dateFinPrevue raw:", dateFinPrevueValue);
    console.log("DEBUG: Maintenance form data being sent:", maintenanceData);
    console.log("DEBUG: dateDebut ISO format:", maintenanceData.dateDebut);
    console.log("DEBUG: dateFinPrevue ISO format:", maintenanceData.dateFinPrevue);

    let response;
    if (currentEditingMaintenance) {
      response = await api.maintenance.update(
        currentEditingMaintenance._id,
        maintenanceData
      );
    } else {
      response = await api.maintenance.create(maintenanceData);
    }

    if (response.success) {
      showMessage(
        currentEditingMaintenance
          ? "Maintenance mise à jour avec succès!"
          : "Maintenance créée avec succès!",
        "success"
      );
      closeMaintenanceModal();
      loadMaintenances();
      loadMaintenanceStats();
    } else {
      console.log("DEBUG: Maintenance creation failed:", response);
      let errorMessage = "Erreur: " + response.error;
      if (response.details && response.details.length > 0) {
        errorMessage += "\nDétails de validation:";
        response.details.forEach(detail => {
          errorMessage += `\n- ${detail.field}: ${detail.message}`;
        });
      }
      showMessage(errorMessage, "error");
    }
  } catch (error) {
    console.error("Error saving maintenance:", error);
    let errorMessage = "Erreur lors de l'enregistrement: " + error.message;
    
    // If there's a response with validation details, show them
    if (error.response && error.response.details) {
      errorMessage += "\nDétails de validation:";
      error.response.details.forEach(detail => {
        errorMessage += `\n- ${detail.field}: ${detail.message}`;
      });
    }
    
    showMessage(errorMessage, "error");
  } finally {
    showLoading(false);
  }
}

// Delete maintenance
function deleteMaintenance(id) {
  maintenanceToDelete = id;
  confirmDeleteModal.style.display = "flex";
}

// Confirm delete maintenance
async function confirmDeleteMaintenance() {
  if (!maintenanceToDelete) return;

  try {
    showLoading(true);
    const response = await api.maintenance.delete(maintenanceToDelete);

    if (response.success) {
      showMessage("Maintenance supprimée avec succès!", "success");
      loadMaintenances();
      loadMaintenanceStats();
    } else {
      showMessage("Erreur lors de la suppression: " + response.error, "error");
    }
  } catch (error) {
    console.error("Error deleting maintenance:", error);
    showMessage("Erreur lors de la suppression: " + error.message, "error");
  } finally {
    showLoading(false);
    closeConfirmDeleteModal();
  }
}

// Close modals
function closeMaintenanceModal() {
  maintenanceModal.style.display = "none";
  currentEditingMaintenance = null;
}

function closeConfirmDeleteModal() {
  confirmDeleteModal.style.display = "none";
  maintenanceToDelete = null;
}

// Refresh maintenance list
function refreshMaintenanceList() {
  loadMaintenances();
  loadMaintenanceStats();
}

// Go back to admin dashboard
function goBack() {
  window.location.href = "admin-dashboard.html";
}

// Logout function
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  showMessage("Déconnexion réussie", "success");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1000);
}

// Global navigation functions
function goBack() {
  window.history.back();
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "index.html";
}

// Additional helper functions for the maintenance page
function editMaintenance(id) {
  const maintenance = maintenances.find((m) => m._id === id);
  if (!maintenance) return;

  currentEditingMaintenance = id;

  // Populate form with maintenance data
  document.getElementById("ressourceId").value =
    maintenance.ressource._id || maintenance.ressourceId;
  document.getElementById("description").value = maintenance.description;
  document.getElementById("dateDebut").value = new Date(maintenance.dateDebut)
    .toISOString()
    .slice(0, 16);
  document.getElementById("dateFinPrevue").value = new Date(
    maintenance.dateFinPrevue
  )
    .toISOString()
    .slice(0, 16);
  document.getElementById("priorite").value = maintenance.priorite;
  document.getElementById("statut").value = maintenance.statut;
  document.getElementById("notes").value = maintenance.notes || "";

  document.getElementById("modalTitle").textContent = "Modifier la maintenance";
  maintenanceModal.style.display = "block";
}

function showDeleteConfirmation(id) {
  maintenanceToDelete = id;
  confirmDeleteModal.style.display = "block";
}

async function deleteMaintenance(id) {
  try {
    const response = await api.maintenance.delete(id);

    if (response.success) {
      showMessage("Maintenance supprimée avec succès", "success");
      loadMaintenances();
      loadMaintenanceStats();
    } else {
      showMessage("Erreur lors de la suppression: " + response.error, "error");
    }
  } catch (error) {
    console.error("Error deleting maintenance:", error);
    showMessage("Erreur lors de la suppression: " + error.message, "error");
  } finally {
    closeConfirmDeleteModal();
  }
}

// Utility functions
function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTimeLocal(date) {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function truncateText(text, maxLength) {
  return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
}

function getPriorityText(priority) {
  const priorities = {
    faible: "Faible",
    moyenne: "Moyenne",
    haute: "Haute",
    urgente: "Urgente",
  };
  return priorities[priority] || priority;
}

function getStatusText(status) {
  const statuses = {
    programmee: "Programmée",
    en_cours: "En cours",
    terminee: "Terminée",
    annulee: "Annulée",
  };
  return statuses[status] || status;
}

function showLoading(show) {
  loadingSpinner.style.display = show ? "flex" : "none";
}

function showMessage(message, type = "info") {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message message-${type}`;
  messageDiv.innerHTML = `
        <i class="fas fa-${
          type === "success"
            ? "check-circle"
            : type === "error"
            ? "exclamation-circle"
            : "info-circle"
        }"></i>
        ${message}
    `;

  messageContainer.innerHTML = "";
  messageContainer.appendChild(messageDiv);

  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.parentNode.removeChild(messageDiv);
    }
  }, 5000);
}
