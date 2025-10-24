import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Divider,
  AppBar,
  Toolbar,
  Badge
} from '@mui/material';
import {
  Map as MapIcon,
  Route as RouteIcon,
  Evacuation as EvacuationIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { MapContainer, TileLayer, GeoJSON, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import L from '../utils/leafletConfig';

const AdminDashboard = () => {
  const [zones, setZones] = useState([]);
  const [evacuations, setEvacuations] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedZone, setSelectedZone] = useState(null);
  const [showEvacuationDialog, setShowEvacuationDialog] = useState(false);
  const [evacuationNotes, setEvacuationNotes] = useState('');
  const [generatingRoutes, setGeneratingRoutes] = useState(false);
  
  const navigate = useNavigate();
  const mapRef = useRef();

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (!token || role !== 'admin') {
      navigate('/admin/login');
      return;
    }

    loadData();
  }, [navigate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [zonesResponse, evacuationsResponse] = await Promise.all([
        axios.get('/api/zones', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }),
        axios.get('/api/evacuations', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        })
      ]);
      
      setZones(zonesResponse.data);
      setEvacuations(evacuationsResponse.data);
    } catch (error) {
      setError('Failed to load data');
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateEvacuationRoutes = async () => {
    try {
      setGeneratingRoutes(true);
      
      // Get high-risk zones
      const highRiskZones = zones.filter(zone => zone.risk_level === 'High' && !zone.evacuated);
      const safeZones = zones.filter(zone => 
        (zone.risk_level === 'Low' || zone.risk_level === 'Normal') && !zone.evacuated
      );

      if (highRiskZones.length === 0) {
        setError('No high-risk zones found');
        return;
      }

      if (safeZones.length === 0) {
        setError('No safe zones found');
        return;
      }

      const sources = highRiskZones.map(zone => ({
        zone_id: zone._id,
        coords: getZoneCentroid(zone.geometry)
      }));

      const targets = safeZones.map(zone => ({
        zone_id: zone._id,
        coords: getZoneCentroid(zone.geometry)
      }));

      const response = await axios.post('/api/routes/compute', {
        sources,
        targets
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      setRoutes(response.data.routes);
    } catch (error) {
      setError('Failed to generate routes');
      console.error('Error generating routes:', error);
    } finally {
      setGeneratingRoutes(false);
    }
  };

  const getZoneCentroid = (geometry) => {
    if (geometry.type === 'Point') {
      return geometry.coordinates; // [lng, lat]
    } else if (geometry.type === 'Polygon') {
      const coords = geometry.coordinates[0];
      const lngs = coords.map(c => c[0]);
      const lats = coords.map(c => c[1]);
      return [sum(lngs) / lngs.length, sum(lats) / lats.length];
    }
    return [0, 0];
  };

  const sum = (arr) => arr.reduce((a, b) => a + b, 0);

  const markZoneEvacuated = async (zoneId, notes = '') => {
    try {
      await axios.post(`/api/zones/${zoneId}/evacuate`, {
        notes
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });

      // Reload data
      await loadData();
      setShowEvacuationDialog(false);
      setEvacuationNotes('');
    } catch (error) {
      setError('Failed to mark zone as evacuated');
      console.error('Error marking zone evacuated:', error);
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High': return '#ff4444';
      case 'Moderate': return '#ff8800';
      case 'Low': return '#44ff44';
      default: return '#888888';
    }
  };

  const getRiskIcon = (riskLevel) => {
    switch (riskLevel) {
      case 'High': return <WarningIcon color="error" />;
      case 'Moderate': return <InfoIcon color="warning" />;
      case 'Low': return <CheckCircleIcon color="success" />;
      default: return <InfoIcon />;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <AppBar position="static" sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
        <Toolbar>
          <MapIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Admin Dashboard - Flood Management
          </Typography>
          <Button
            color="inherit"
            onClick={generateEvacuationRoutes}
            disabled={generatingRoutes}
            startIcon={generatingRoutes ? <CircularProgress size={20} /> : <RouteIcon />}
          >
            Generate Evacuation Routes
          </Button>
          <Button
            color="inherit"
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('role');
              navigate('/admin/login');
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ flex: 1, display: 'flex' }}>
        {/* Left Panel - Zones List */}
        <Paper sx={{ width: 300, p: 2, overflow: 'auto' }}>
          <Typography variant="h6" gutterBottom>
            Flood Risk Zones
          </Typography>
          
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <List>
            {zones.map((zone) => (
              <ListItem key={zone._id} sx={{ mb: 1, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <ListItemText
                  primary={zone.name}
                  secondary={
                    <Box>
                      <Chip
                        label={zone.risk_level}
                        size="small"
                        sx={{ 
                          backgroundColor: getRiskColor(zone.risk_level),
                          color: 'white',
                          mr: 1
                        }}
                      />
                      {zone.evacuated && (
                        <Chip
                          label="Evacuated"
                          size="small"
                          color="success"
                        />
                      )}
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton
                    onClick={() => {
                      setSelectedZone(zone);
                      setShowEvacuationDialog(true);
                    }}
                    disabled={zone.evacuated}
                    color="primary"
                  >
                    <EvacuationIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </Paper>

        {/* Center Panel - Map */}
        <Box sx={{ flex: 1, position: 'relative' }}>
          <MapContainer
            center={[28.6139, 77.2090]} // Delhi coordinates
            zoom={10}
            style={{ height: '100%', width: '100%' }}
            ref={mapRef}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            {/* Render zones */}
            {zones.map((zone) => (
              <GeoJSON
                key={zone._id}
                data={zone.geometry}
                style={{
                  fillColor: getRiskColor(zone.risk_level),
                  weight: 2,
                  opacity: 0.7,
                  color: getRiskColor(zone.risk_level),
                  fillOpacity: 0.3
                }}
                eventHandlers={{
                  click: () => setSelectedZone(zone)
                }}
              >
                <Popup>
                  <Box>
                    <Typography variant="h6">{zone.name}</Typography>
                    <Typography>Risk Level: {zone.risk_level}</Typography>
                    <Typography>Status: {zone.evacuated ? 'Evacuated' : 'Active'}</Typography>
                    {!zone.evacuated && (
                      <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => {
                          setSelectedZone(zone);
                          setShowEvacuationDialog(true);
                        }}
                        sx={{ mt: 1 }}
                      >
                        Mark Evacuated
                      </Button>
                    )}
                  </Box>
                </Popup>
              </GeoJSON>
            ))}

            {/* Render routes */}
            {routes.map((route, index) => (
              <GeoJSON
                key={index}
                data={{
                  type: 'LineString',
                  coordinates: route.path
                }}
                style={{
                  color: '#ff0000',
                  weight: 3,
                  opacity: 0.8
                }}
              />
            ))}
          </MapContainer>
        </Box>

        {/* Right Panel - Evacuation History */}
        <Paper sx={{ width: 300, p: 2, overflow: 'auto' }}>
          <Typography variant="h6" gutterBottom>
            Evacuation History
          </Typography>
          
          <List>
            {evacuations.map((evacuation) => (
              <ListItem key={evacuation._id} sx={{ mb: 1, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <ListItemText
                  primary={`Zone: ${evacuation.zone_id}`}
                  secondary={
                    <Box>
                      <Typography variant="body2">
                        {new Date(evacuation.evacuated_at).toLocaleString()}
                      </Typography>
                      {evacuation.notes && (
                        <Typography variant="body2" color="text.secondary">
                          {evacuation.notes}
                        </Typography>
                      )}
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        </Paper>
      </Box>

      {/* Evacuation Dialog */}
      <Dialog open={showEvacuationDialog} onClose={() => setShowEvacuationDialog(false)}>
        <DialogTitle>Mark Zone as Evacuated</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Zone: {selectedZone?.name}
          </Typography>
          <TextField
            fullWidth
            label="Notes (optional)"
            multiline
            rows={3}
            value={evacuationNotes}
            onChange={(e) => setEvacuationNotes(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowEvacuationDialog(false)}>Cancel</Button>
          <Button
            onClick={() => markZoneEvacuated(selectedZone?._id, evacuationNotes)}
            variant="contained"
            color="primary"
          >
            Mark Evacuated
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;
