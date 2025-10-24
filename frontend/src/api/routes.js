import axios from 'axios';
import { getAuthHeaders } from './auth';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';

// Routes API functions
export const routesAPI = {
  // Compute evacuation routes
  computeRoutes: async (sources, targets) => {
    const response = await axios.post(`${API_BASE_URL}/api/routes/compute`, {
      sources,
      targets
    }, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Get nearest safe zone for a specific zone
  getNearestSafeZone: async (zoneId) => {
    const response = await axios.get(`${API_BASE_URL}/api/routes/zone/${zoneId}/nearest-safe`, {
      headers: getAuthHeaders()
    });
    return response.data;
  }
};

