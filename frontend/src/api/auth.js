import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';

// Auth API functions
export const authAPI = {
  // Login with username and password
  login: async (username, password) => {
    const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      username,
      password
    });
    return response.data;
  },

  // Verify PIN for admin users
  verifyPin: async (tempToken, pin) => {
    const response = await axios.post(`${API_BASE_URL}/api/auth/verify-pin`, {
      temp_token: tempToken,
      pin
    });
    return response.data;
  },

  // Logout
  logout: async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        await axios.post(`${API_BASE_URL}/api/auth/logout`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  },

  // Get current user info
  getCurrentUser: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('No token found');
    }

    const response = await axios.get(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    return !!(token && role);
  },

  // Check if user is admin
  isAdmin: () => {
    const role = localStorage.getItem('role');
    return role === 'admin';
  }
};

// Helper function to get auth headers
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

