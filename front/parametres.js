// parametres.js - User profile management functionality

let currentUser = null;

// DOM elements
const loadingSpinner = document.getElementById("loadingSpinner");
const messageContainer = document.getElementById("messageContainer");
const profileForm = document.getElementById("profileForm");
const passwordForm = document.getElementById("passwordForm");
const confirmModal = document.getElementById("confirmModal");

// Initialize page
document.addEventListener("DOMContentLoaded", function () {
  checkAuth();
  loadUserProfile();
  setupEventListeners();
});

// Check authentication
function checkAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    showMessage("Vous devez être connecté pour accéder à cette page.", "error");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
    return false;
  }
  return true;
}

// Setup event listeners
function setupEventListeners() {
  profileForm.addEventListener("submit", handleProfileUpdate);
  passwordForm.addEventListener("submit", handlePasswordChange);

  // Password confirmation validation
  const confirmerMotDePasse = document.getElementById("confirmerMotDePasse");
  const nouveauMotDePasse = document.getElementById("nouveauMotDePasse");

  confirmerMotDePasse.addEventListener("input", function () {
    if (this.value !== nouveauMotDePasse.value) {
      this.setCustomValidity("Les mots de passe ne correspondent pas");
    } else {
      this.setCustomValidity("");
    }
  });

  nouveauMotDePasse.addEventListener("input", function () {
    if (confirmerMotDePasse.value && confirmerMotDePasse.value !== this.value) {
      confirmerMotDePasse.setCustomValidity(
        "Les mots de passe ne correspondent pas"
      );
    } else {
      confirmerMotDePasse.setCustomValidity("");
    }
  });
}

// Load user profile
async function loadUserProfile() {
  try {
    showLoading(true);
    const response = await api.getUserProfile();

    if (response.success) {
      currentUser = response.data;
      populateForm();
    } else {
      showMessage(
        "Erreur lors du chargement du profil: " + response.error,
        "error"
      );
    }
  } catch (error) {
    console.error("Error loading profile:", error);
    showMessage(
      "Erreur lors du chargement du profil: " + error.message,
      "error"
    );
  } finally {
    showLoading(false);
  }
}

// Populate form with user data
function populateForm() {
  if (!currentUser) return;

  document.getElementById("nom").value = currentUser.nom || "";
  document.getElementById("email").value = currentUser.email || "";
  document.getElementById("role").value =
    getRoleDisplayName(currentUser.role) || "";
}

// Get display name for role
function getRoleDisplayName(role) {
  const roleMap = {
    admin: "Administrateur",
    enseignant: "Enseignant",
    etudiant: "Étudiant",
  };
  return roleMap[role] || role;
}

// Handle profile update
async function handleProfileUpdate(e) {
  e.preventDefault();

  try {
    showLoading(true);

    const formData = new FormData(profileForm);
    const updateData = {
      nom: formData.get("nom"),
      email: formData.get("email"),
    };

    // Basic validation
    if (!updateData.nom.trim()) {
      showMessage("Le nom est requis", "error");
      return;
    }

    if (!updateData.email.trim()) {
      showMessage("L'email est requis", "error");
      return;
    }

    const response = await api.updateUserProfile(updateData);

    if (response.success) {
      currentUser = { ...currentUser, ...updateData };
      showMessage("Profil mis à jour avec succès!", "success");
    } else {
      showMessage("Erreur lors de la mise à jour: " + response.error, "error");
    }
  } catch (error) {
    console.error("Error updating profile:", error);
    showMessage("Erreur lors de la mise à jour: " + error.message, "error");
  } finally {
    showLoading(false);
  }
}

// Handle password change
async function handlePasswordChange(e) {
  e.preventDefault();

  try {
    showLoading(true);

    const formData = new FormData(passwordForm);
    const passwordData = {
      ancienMotDePasse: formData.get("ancienMotDePasse"),
      nouveauMotDePasse: formData.get("nouveauMotDePasse"),
    };

    // Validation
    if (passwordData.nouveauMotDePasse.length < 6) {
      showMessage(
        "Le nouveau mot de passe doit contenir au moins 6 caractères",
        "error"
      );
      return;
    }

    if (
      passwordData.nouveauMotDePasse !== formData.get("confirmerMotDePasse")
    ) {
      showMessage("Les mots de passe ne correspondent pas", "error");
      return;
    }

    const response = await api.changePassword(passwordData);

    if (response.success) {
      showMessage("Mot de passe changé avec succès!", "success");
      passwordForm.reset();
    } else {
      showMessage(
        "Erreur lors du changement de mot de passe: " + response.error,
        "error"
      );
    }
  } catch (error) {
    console.error("Error changing password:", error);
    showMessage(
      "Erreur lors du changement de mot de passe: " + error.message,
      "error"
    );
  } finally {
    showLoading(false);
  }
}

// Delete account
function deleteAccount() {
  confirmModal.style.display = "flex";
}

// Close confirmation modal
function closeConfirmModal() {
  confirmModal.style.display = "none";
}

// Confirm account deletion
async function confirmDeleteAccount() {
  try {
    showLoading(true);
    const response = await api.deleteUserAccount();

    if (response.success) {
      showMessage(
        "Compte supprimé avec succès. Vous allez être redirigé...",
        "success"
      );
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 2000);
    } else {
      showMessage("Erreur lors de la suppression: " + response.error, "error");
    }
  } catch (error) {
    console.error("Error deleting account:", error);
    showMessage("Erreur lors de la suppression: " + error.message, "error");
  } finally {
    showLoading(false);
    closeConfirmModal();
  }
}

// Go back to previous page
function goBack() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  if (user.role === "admin") {
    window.location.href = "admin-dashboard.html";
  } else {
    window.location.href = "autres.html";
  }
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

// Show loading spinner
function showLoading(show) {
  loadingSpinner.style.display = show ? "flex" : "none";
}

// Show message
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

  // Auto-hide after 5 seconds
  setTimeout(() => {
    if (messageDiv.parentNode) {
      messageDiv.parentNode.removeChild(messageDiv);
    }
  }, 5000);
}
