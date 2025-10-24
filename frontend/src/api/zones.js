import axios from 'axios';
import { getAuthHeaders } from './auth';

const API_BASE_URL = process.env.REACT_APP_API_URL || '';

// Zones API functions
export const zonesAPI = {
  // Get all zones
  getZones: async () => {
    const response = await axios.get(`${API_BASE_URL}/api/zones`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Get a specific zone
  getZone: async (zoneId) => {
    const response = await axios.get(`${API_BASE_URL}/api/zones/${zoneId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Create a new zone (admin only)
  createZone: async (zoneData) => {
    const response = await axios.post(`${API_BASE_URL}/api/zones`, zoneData, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Update a zone (admin only)
  updateZone: async (zoneId, updateData) => {
    const response = await axios.put(`${API_BASE_URL}/api/zones/${zoneId}`, updateData, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Delete a zone (admin only)
  deleteZone: async (zoneId) => {
    const response = await axios.delete(`${API_BASE_URL}/api/zones/${zoneId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Mark zone as evacuated (admin only)
  markEvacuated: async (zoneId, notes = '') => {
    const response = await axios.post(`${API_BASE_URL}/api/zones/${zoneId}/evacuate`, {
      notes
    }, {
      headers: getAuthHeaders()
    });
    return response.data;
  }
};

// Evacuations API functions
export const evacuationsAPI = {
  // Get all evacuations
  getEvacuations: async () => {
    const response = await axios.get(`${API_BASE_URL}/api/evacuations`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Get evacuations for a specific zone
  getZoneEvacuations: async (zoneId) => {
    const response = await axios.get(`${API_BASE_URL}/api/evacuations/zone/${zoneId}`, {
      headers: getAuthHeaders()
    });
    return response.data;
  },

  // Create evacuation record (admin only)
  createEvacuation: async (evacuationData) => {
    const response = await axios.post(`${API_BASE_URL}/api/evacuations`, evacuationData, {
      headers: getAuthHeaders()
    });
    return response.data;
  }
};

