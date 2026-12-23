// API configuration
// في ملف api.js بالواجهة الأمامية
const API_BASE_URL = "http://localhost:8080/api"; // تغيير إلى منفذ الخلفية
// Authentication API calls
const api = {
  // Helper function to handle API responses
  handleResponse: async (response) => {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Une erreur est survenue");
    }
    return data;
  },

  login: async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
        credentials: "include",
        mode: "cors",
      });

      const data = await api.handleResponse(response);

      // Store the token and user data in localStorage
      console.log("DEBUG: Login response data:", data);
      console.log("DEBUG: Storing token:", data.token ? "present" : "missing");
      console.log("DEBUG: Storing userRole:", data.user.role);
      
      localStorage.setItem("token", data.token);
      localStorage.setItem("userRole", data.user.role);
      localStorage.setItem(
        "userData",
        JSON.stringify({
          email: data.user.email,
          role: data.user.role,
          nom: data.user.nom,
          prenom: data.user.prenom,
          id: data.user.id,
        })
      );

      // Verify storage
      console.log("DEBUG: Verification - stored userRole:", localStorage.getItem("userRole"));
      console.log("DEBUG: Verification - stored userData:", localStorage.getItem("userData"));

      return data;
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  },

  register: async (userData) => {
    try {
      // Validate required fields based on role
      if (
        !userData.nom ||
        !userData.prenom ||
        !userData.email ||
        !userData.password ||
        !userData.role
      ) {
        throw new Error("Tous les champs obligatoires doivent être remplis");
      }

      // Map frontend role names to backend role names
      let backendRole = userData.role;
      if (userData.role === "Admin") backendRole = "admin";
      else if (userData.role === "Enseignant") backendRole = "enseignant";
      else if (userData.role === "Etudiant") backendRole = "etudiant";

      const requestData = {
        nom: userData.nom,
        prenom: userData.prenom,
        email: userData.email,
        password: userData.password,
        role: backendRole,
        departement: userData.departement || "Non spécifié",
      };

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const data = await api.handleResponse(response);

      // Store the token
      localStorage.setItem("token", data.token);

      // Store the role
      localStorage.setItem("userRole", data.user.role);

      // Store user data
      const userDataToStore = {
        email: data.user.email,
        role: data.user.role,
        nom: data.user.nom,
        prenom: data.user.prenom,
        id: data.user.id,
      };
      localStorage.setItem("userData", JSON.stringify(userDataToStore));

      return {
        success: true,
        role: data.user.role,
        token: data.token,
        userData: userDataToStore,
      };
    } catch (error) {
      console.error("Registration error in api.js:", error);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userData");
    window.location.replace("login.html");
  },

  // Helper function to check if user is authenticated
  isAuthenticated: () => {
    try {
      const token = localStorage.getItem("token");
      const isAuth = !!token;
      console.log("DEBUG: isAuthenticated() called, token exists:", !!token, "returning:", isAuth);
      return isAuth;
    } catch (error) {
      console.error("DEBUG: isAuthenticated() error:", error);
      return false;
    }
  },

  // Helper function to get user role
  getUserRole: () => {
    try {
      const role = localStorage.getItem("userRole");
      console.log("DEBUG: getUserRole() called, returning:", role, "type:", typeof role);
      return role;
    } catch (error) {
      console.error("DEBUG: getUserRole() error:", error);
      return null;
    }
  },

  // Helper function to get auth headers
  getAuthHeaders: () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  },

  // Resources API
  resources: {
    getPublic: async (params = {}) => {
      const urlParams = new URLSearchParams();
      if (params.type) urlParams.append("type", params.type);
      if (params.search) urlParams.append("search", params.search);
      if (params.page) urlParams.append("page", params.page);
      if (params.limit) urlParams.append("limit", params.limit);

      const url = `${API_BASE_URL}/resources/public${
        urlParams.toString() ? "?" + urlParams.toString() : ""
      }`;
      const response = await fetch(url);
      return await api.handleResponse(response);
    },

    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/resources`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    getById: async (id) => {
      const response = await fetch(`${API_BASE_URL}/resources/${id}`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    create: async (resourceData) => {
      const response = await fetch(`${API_BASE_URL}/resources`, {
        method: "POST",
        headers: api.getAuthHeaders(),
        body: JSON.stringify(resourceData),
      });
      return await api.handleResponse(response);
    },

    update: async (id, resourceData) => {
      const response = await fetch(`${API_BASE_URL}/resources/${id}`, {
        method: "PUT",
        headers: api.getAuthHeaders(),
        body: JSON.stringify(resourceData),
      });
      return await api.handleResponse(response);
    },

    delete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/resources/${id}`, {
        method: "DELETE",
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    getAvailable: async (params = {}) => {
      const urlParams = new URLSearchParams();
      if (params.dateDebut) urlParams.append("dateDebut", params.dateDebut);
      if (params.dateFin) urlParams.append("dateFin", params.dateFin);
      if (params.heureDebut) urlParams.append("heureDebut", params.heureDebut);
      if (params.heureFin) urlParams.append("heureFin", params.heureFin);
      if (params.type) urlParams.append("type", params.type);

      const url = `${API_BASE_URL}/resources/available${
        urlParams.toString() ? "?" + urlParams.toString() : ""
      }`;
      const response = await fetch(url, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },
  },

  // Reservations API
  reservations: {
    getAll: async () => {
      const response = await fetch(`${API_BASE_URL}/reservations`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    getMy: async () => {
      const response = await fetch(
        `${API_BASE_URL}/reservations/my-reservations`,
        {
          headers: api.getAuthHeaders(),
        }
      );
      return await api.handleResponse(response);
    },

    getById: async (id) => {
      const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    create: async (reservationData) => {
      const response = await fetch(`${API_BASE_URL}/reservations`, {
        method: "POST",
        headers: api.getAuthHeaders(),
        body: JSON.stringify(reservationData),
      });
      return await api.handleResponse(response);
    },

    update: async (id, reservationData) => {
      const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
        method: "PUT",
        headers: api.getAuthHeaders(),
        body: JSON.stringify(reservationData),
      });
      return await api.handleResponse(response);
    },

    cancel: async (id) => {
      const response = await fetch(`${API_BASE_URL}/reservations/${id}`, {
        method: "DELETE",
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },
  },

  // Profile Management API
  getUserProfile: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: api.getAuthHeaders(),
    });
    return await api.handleResponse(response);
  },

  updateUserProfile: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "PUT",
      headers: api.getAuthHeaders(),
      body: JSON.stringify(userData),
    });
    return await api.handleResponse(response);
  },

  changePassword: async (passwordData) => {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: "POST",
      headers: api.getAuthHeaders(),
      body: JSON.stringify(passwordData),
    });
    return await api.handleResponse(response);
  },

  deleteUserAccount: async () => {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "DELETE",
      headers: api.getAuthHeaders(),
    });
    return await api.handleResponse(response);
  },

  // Admin API
  admin: {
    getUsers: async () => {
      const response = await fetch(`${API_BASE_URL}/admin/users`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    getUser: async (id) => {
      const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    updateUser: async (id, userData) => {
      const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
        method: "PUT",
        headers: api.getAuthHeaders(),
        body: JSON.stringify(userData),
      });
      return await api.handleResponse(response);
    },

    deleteUser: async (id) => {
      const response = await fetch(`${API_BASE_URL}/admin/users/${id}`, {
        method: "DELETE",
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    getStats: async () => {
      const response = await fetch(`${API_BASE_URL}/admin/stats`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },
  },

  // Maintenance API
  maintenance: {
    getAll: async (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      const url = queryString
        ? `${API_BASE_URL}/maintenances?${queryString}`
        : `${API_BASE_URL}/maintenances`;
      const response = await fetch(url, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    getById: async (id) => {
      const response = await fetch(`${API_BASE_URL}/maintenances/${id}`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    create: async (maintenanceData) => {
      const response = await fetch(`${API_BASE_URL}/maintenances`, {
        method: "POST",
        headers: api.getAuthHeaders(),
        body: JSON.stringify(maintenanceData),
      });
      return await api.handleResponse(response);
    },

    update: async (id, maintenanceData) => {
      const response = await fetch(`${API_BASE_URL}/maintenances/${id}`, {
        method: "PUT",
        headers: api.getAuthHeaders(),
        body: JSON.stringify(maintenanceData),
      });
      return await api.handleResponse(response);
    },

    delete: async (id) => {
      const response = await fetch(`${API_BASE_URL}/maintenances/${id}`, {
        method: "DELETE",
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },

    getStats: async () => {
      const response = await fetch(`${API_BASE_URL}/maintenances/stats`, {
        headers: api.getAuthHeaders(),
      });
      return await api.handleResponse(response);
    },
  },
};

// Export the api object
window.api = api;
