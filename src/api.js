/**
 * API Service Layer for PermitPro
 * Handles all backend communication including authentication, CRUD operations,
 * and file uploads. Implements proper error handling and JWT token management.
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

/**
 * API Client Class
 * Provides a centralized way to handle HTTP requests with authentication
 */
class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
    // Initialize token from localStorage on construction
    this.token = this.getStoredToken();
  }

  /**
   * Get stored token from localStorage
   * @returns {string|null} Stored token or null
   */
  getStoredToken() {
    try {
      return localStorage.getItem('permitProToken');
    } catch (error) {
      console.warn('Failed to access localStorage:', error);
      return null;
    }
  }

  /**
   * Set authentication token
   * @param {string} token - JWT token
   */
  setToken(token) {
    this.token = token;
    try {
      localStorage.setItem('permitProToken', token);
    } catch (error) {
      console.warn('Failed to store token in localStorage:', error);
    }
  }

  /**
   * Clear authentication token
   */
  clearToken() {
    this.token = null;
    try {
      localStorage.removeItem('permitProToken');
    } catch (error) {
      console.warn('Failed to remove token from localStorage:', error);
    }
  }

  /**
   * Get request headers with authentication
   * @returns {Object} Headers object
   */
  getHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };
    
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  /**
   * Make HTTP request with error handling
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise} Response data
   */
  async request(endpoint, options = {}) {
    try {
      const url = `${this.baseURL}${endpoint}`;
      const config = {
        headers: this.getHeaders(),
        ...options,
      };

      const response = await fetch(url, config);
      
      // Handle unauthorized responses
      if (response.status === 401) {
        // Only clear token if we had one to begin with
        if (this.token) {
          console.log('Authentication failed, clearing token');
          this.clearToken();
        }
        // Don't redirect automatically - let the component handle it
        throw new Error('Authentication expired. Please login again.');
      }

      // Handle other error responses
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Handle empty responses
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return await response.text();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  /**
   * GET request
   * @param {string} endpoint - API endpoint
   * @returns {Promise} Response data
   */
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  /**
   * POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body
   * @returns {Promise} Response data
   */
  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * PUT request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request body
   * @returns {Promise} Response data
   */
  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE request
   * @param {string} endpoint - API endpoint
   * @returns {Promise} Response data
   */
  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  /**
   * Upload file with FormData
   * @param {string} endpoint - API endpoint
   * @param {FormData} formData - Form data containing file and other fields
   * @returns {Promise} Response data
   */
  async upload(endpoint, formData) {
    const headers = { ...this.getHeaders() };
    delete headers['Content-Type']; // Let browser set content-type for FormData
    
    return this.request(endpoint, {
      method: 'POST',
      headers,
      body: formData,
    });
  }
}

// Create singleton instance
const apiClient = new ApiClient();

/**
 * Authentication API Service
 */
export const authAPI = {
  /**
   * User login
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise} User data with token
   */
  async login(email, password) {
    const response = await apiClient.post('/auth/login', { email, password });
    apiClient.setToken(response.token);
    return response;
  },

  /**
   * User registration
   * @param {string} email - User email
   * @param {string} password - User password
   * @param {string} role - User role (Admin/User)
   * @returns {Promise} User data with token
   */
  async register(email, password, role = 'User') {
    const response = await apiClient.post('/auth/register', { email, password, role });
    apiClient.setToken(response.token);
    return response;
  },

  /**
   * User logout
   */
  logout() {
    apiClient.clearToken();
  },

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    return !!apiClient.token;
  },

  /**
   * Get current token
   * @returns {string|null} Current JWT token
   */
  getToken() {
    return apiClient.token;
  }
};

/**
 * Permit Packages API Service
 */
export const permitsAPI = {
  /**
   * Get all permit packages
   * @returns {Promise} Array of permit packages
   */
  async getAll() {
    return apiClient.get('/permits');
  },

  /**
   * Get permit package by ID
   * @param {number} id - Package ID
   * @returns {Promise} Permit package data
   */
  async getById(id) {
    return apiClient.get(`/permits/${id}`);
  },

  /**
   * Create new permit package
   * @param {Object} packageData - Package data
   * @param {File} templateFile - PDF template file
   * @returns {Promise} Created package data
   */
  async create(packageData, templateFile) {
    const formData = new FormData();
    
    // Add package data
    Object.keys(packageData).forEach(key => {
      formData.append(key, packageData[key]);
    });
    
    // Add template file
    if (templateFile) {
      formData.append('template', templateFile);
    }
    
    return apiClient.upload('/permits', formData);
  },

  /**
   * Update permit package
   * @param {number} id - Package ID
   * @param {Object} updateData - Update data
   * @returns {Promise} Updated package data
   */
  async update(id, updateData) {
    return apiClient.put(`/permits/${id}`, updateData);
  },

  /**
   * Delete permit package
   * @param {number} id - Package ID
   * @returns {Promise} Deletion confirmation
   */
  async delete(id) {
    return apiClient.delete(`/permits/${id}`);
  },

  /**
   * Generate filled PDF for package
   * @param {number} id - Package ID
   * @returns {Promise} PDF blob
   */
  async generatePDF(id) {
    const response = await fetch(`${API_BASE_URL}/permits/${id}/generate-pdf`, {
      headers: {
        'Authorization': `Bearer ${apiClient.token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to generate PDF');
    }
    
    return response.blob();
  }
};

/**
 * Customers API Service
 */
export const customersAPI = {
  /**
   * Get all customers
   * @returns {Promise} Array of customers
   */
  async getAll() {
    return apiClient.get('/customers');
  },

  /**
   * Create new customer
   * @param {Object} customerData - Customer data
   * @returns {Promise} Created customer data
   */
  async create(customerData) {
    return apiClient.post('/customers', customerData);
  },

  /**
   * Update customer
   * @param {number} id - Customer ID
   * @param {Object} updateData - Update data
   * @returns {Promise} Updated customer data
   */
  async update(id, updateData) {
    return apiClient.put(`/customers/${id}`, updateData);
  }
};

/**
 * Contractors API Service
 */
export const contractorsAPI = {
  /**
   * Get all contractors
   * @returns {Promise} Array of contractors
   */
  async getAll() {
    return apiClient.get('/contractors');
  },

  /**
   * Create new contractor
   * @param {Object} contractorData - Contractor data
   * @returns {Promise} Created contractor data
   */
  async create(contractorData) {
    return apiClient.post('/contractors', contractorData);
  },

  /**
   * Update contractor
   * @param {number} id - Contractor ID
   * @param {Object} updateData - Update data
   * @returns {Promise} Updated contractor data
   */
  async update(id, updateData) {
    return apiClient.put(`/contractors/${id}`, updateData);
  }
};

/**
 * Documents API Service
 */
export const documentsAPI = {
  /**
   * Upload document to package
   * @param {number} packageId - Package ID
   * @param {File} file - Document file
   * @param {string} documentType - Type of document
   * @returns {Promise} Uploaded document data
   */
  async upload(packageId, file, documentType = 'Attachment') {
    const formData = new FormData();
    formData.append('document', file);
    formData.append('documentType', documentType);
    
    return apiClient.upload(`/permits/${packageId}/documents`, formData);
  },

  /**
   * Delete document
   * @param {number} packageId - Package ID
   * @param {number} documentId - Document ID
   * @returns {Promise} Deletion confirmation
   */
  async delete(packageId, documentId) {
    return apiClient.delete(`/permits/${packageId}/documents/${documentId}`);
  }
};

export default apiClient;
