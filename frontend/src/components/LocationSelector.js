import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Autocomplete,
  Paper,
  Divider,
  IconButton,
  Tooltip,
  Collapse,
  Alert
} from '@mui/material';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme } from '@mui/material/styles';

// List of major Indian cities for autocomplete
const INDIAN_CITIES = [
  { name: 'Mumbai', state: 'Maharashtra', coordinates: [72.8777, 19.0760] },
  { name: 'Delhi', state: 'Delhi', coordinates: [77.2090, 28.6139] },
  { name: 'Bangalore', state: 'Karnataka', coordinates: [77.5946, 12.9716] },
  { name: 'Chennai', state: 'Tamil Nadu', coordinates: [80.2707, 13.0827] },
  { name: 'Kolkata', state: 'West Bengal', coordinates: [88.3639, 22.5726] },
  { name: 'Hyderabad', state: 'Telangana', coordinates: [78.4867, 17.3850] },
  { name: 'Pune', state: 'Maharashtra', coordinates: [73.8567, 18.5204] },
  { name: 'Ahmedabad', state: 'Gujarat', coordinates: [72.5714, 23.0225] },
  { name: 'Varanasi', state: 'Uttar Pradesh', coordinates: [82.9739, 25.3176] },
  { name: 'Patna', state: 'Bihar', coordinates: [85.1376, 25.5941] },
  { name: 'Guwahati', state: 'Assam', coordinates: [91.7362, 26.1445] },
  { name: 'Kochi', state: 'Kerala', coordinates: [76.2673, 9.9312] },
  { name: 'Jaipur', state: 'Rajasthan', coordinates: [75.7873, 26.9124] },
  { name: 'Lucknow', state: 'Uttar Pradesh', coordinates: [80.9462, 26.8467] },
  { name: 'Bhopal', state: 'Madhya Pradesh', coordinates: [77.4126, 23.2599] },
  { name: 'Surat', state: 'Gujarat', coordinates: [72.8311, 21.1702] },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', coordinates: [83.2185, 17.6868] },
  { name: 'Bhubaneswar', state: 'Odisha', coordinates: [85.8245, 20.2961] },
  { name: 'Chandigarh', state: 'Chandigarh', coordinates: [76.7794, 30.7333] },
  { name: 'Dehradun', state: 'Uttarakhand', coordinates: [78.0322, 30.3165] }
];

const LocationSelector = ({ onLocationSelect, initialLocation }) => {
  const theme = useTheme();
  const [location, setLocation] = useState(initialLocation || { name: 'Delhi', state: 'Delhi', coordinates: [77.2090, 28.6139] });
  const [searchQuery, setSearchQuery] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [showAlert, setShowAlert] = useState(false);

  // Initialize with initial location if provided
  useEffect(() => {
    if (initialLocation) {
      setLocation(initialLocation);
    }
  }, [initialLocation]);

  // Get user's current location
  const getCurrentLocation = useCallback(() => {
    setIsGettingLocation(true);
    setLocationError(null);
    
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setIsGettingLocation(false);
      setShowAlert(true);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Try to get location name from coordinates using a reverse geocoding service
          // For demo purposes, we'll find the nearest city in our predefined list
          const nearestCity = findNearestCity(latitude, longitude);
          
          const newLocation = {
            name: nearestCity.name,
            state: nearestCity.state,
            coordinates: nearestCity.coordinates,
            // Add the actual coordinates from geolocation
            userCoordinates: [longitude, latitude]
          };
          
          setLocation(newLocation);
          if (onLocationSelect) {
            onLocationSelect(newLocation);
          }
          
          setShowAlert(true);
        } catch (error) {
          console.error('Error getting location name:', error);
          setLocationError('Could not determine your location name');
          setShowAlert(true);
        } finally {
          setIsGettingLocation(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLocationError(`Could not get your location: ${error.message}`);
        setIsGettingLocation(false);
        setShowAlert(true);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [onLocationSelect]);

  // Find the nearest city to the user's coordinates
  const findNearestCity = (latitude, longitude) => {
    let nearestCity = INDIAN_CITIES[0];
    let minDistance = Number.MAX_VALUE;
    
    INDIAN_CITIES.forEach(city => {
      const cityLat = city.coordinates[1];
      const cityLng = city.coordinates[0];
      
      // Calculate distance using Haversine formula
      const distance = calculateDistance(latitude, longitude, cityLat, cityLng);
      
      if (distance < minDistance) {
        minDistance = distance;
        nearestCity = city;
      }
    });
    
    return nearestCity;
  };

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const distance = R * c; // Distance in km
    return distance;
  };

  const deg2rad = (deg) => {
    return deg * (Math.PI/180);
  };

  // Handle city selection from autocomplete
  const handleCitySelect = (event, value) => {
    if (value) {
      const newLocation = {
        name: value.name,
        state: value.state,
        coordinates: value.coordinates
      };
      
      setLocation(newLocation);
      if (onLocationSelect) {
        onLocationSelect(newLocation);
      }
      
      setShowAlert(true);
    }
  };

  return (
    <Paper 
      elevation={2} 
      sx={{ 
        p: 2, 
        mb: 3, 
        borderRadius: 2,
        background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,245,255,0.9) 100%)',
        border: '1px solid rgba(58, 134, 255, 0.2)'
      }}
    >
      <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
        <LocationOnIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
        Location Settings
      </Typography>
      
      <Divider sx={{ mb: 2 }} />
      
      <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
        <Autocomplete
          id="city-select"
          options={INDIAN_CITIES}
          getOptionLabel={(option) => `${option.name}, ${option.state}`}
          value={INDIAN_CITIES.find(city => city.name === location.name) || null}
          onChange={handleCitySelect}
          sx={{ flex: 1, mr: 1 }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Select City"
              placeholder="Search for a city"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <>
                    <SearchIcon color="action" sx={{ ml: 1, mr: 0.5 }} />
                    {params.InputProps.startAdornment}
                  </>
                )
              }}
            />
          )}
        />
        
        <Tooltip title="Use your current location">
          <Button
            variant="outlined"
            color="primary"
            onClick={getCurrentLocation}
            disabled={isGettingLocation}
            startIcon={isGettingLocation ? <CircularProgress size={20} /> : <MyLocationIcon />}
            sx={{ height: '56px', minWidth: '160px' }}
          >
            {isGettingLocation ? 'Locating...' : 'Current Location'}
          </Button>
        </Tooltip>
      </Box>
      
      <Collapse in={showAlert}>
        <Alert 
          severity={locationError ? "error" : "success"}
          action={
            <IconButton
              aria-label="close"
              color="inherit"
              size="small"
              onClick={() => setShowAlert(false)}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          }
          sx={{ mb: 2 }}
        >
          {locationError ? 
            locationError : 
            `Location set to ${location.name}, ${location.state}`
          }
        </Alert>
      </Collapse>
      
      <Typography variant="body2" color="text.secondary">
        Flood risk predictions will be calculated for {location.name}, {location.state} using real-time weather data.
      </Typography>
    </Paper>
  );
};

export default LocationSelector;
