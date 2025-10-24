import React, { useState, useEffect } from 'react';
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
  AppBar,
  Toolbar
} from '@mui/material';
import {
  Map as MapIcon,
  Route as RouteIcon,
  Evacuation as EvacuationIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboardSimple = () => {
  const [zones, setZones] = useState([]);
  const [evacuations, setEvacuations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedZone, setSelectedZone] = useState(null);
  const [showEvacuationDialog, setShowEvacuationDialog] = useState(false);
  const [evacuationNotes, setEvacuationNotes] = useState('');
  
  const navigate = useNavigate();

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

      <Box sx={{ flex: 1, display: 'flex', p: 2 }}>
        {/* Left Panel - Zones List */}
        <Paper sx={{ width: 300, p: 2, overflow: 'auto', mr: 2 }}>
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

        {/* Center Panel - Map Placeholder */}
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f5f5f5', borderRadius: 2, mr: 2 }}>
          <Box sx={{ textAlign: 'center' }}>
            <MapIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h6" color="primary">
              Interactive Map
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Map visualization will be available in the full version
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {zones.length} zones loaded
            </Typography>
          </Box>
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

export default AdminDashboardSimple;

