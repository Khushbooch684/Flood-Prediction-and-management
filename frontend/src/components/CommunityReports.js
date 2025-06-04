import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Grid,
  Slider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  Rating,
  CircularProgress,
  Alert,
  useTheme,
  Tooltip,
  Collapse
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import WaterIcon from '@mui/icons-material/Water';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import VerifiedIcon from '@mui/icons-material/Verified';
import WarningIcon from '@mui/icons-material/Warning';
import { useSpring, animated } from 'react-spring';
import axios from 'axios';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

// Mock community reports data
const mockReports = [
  {
    id: 1,
    location: 'Varanasi, Uttar Pradesh',
    coordinates: { lat: 25.3176, lng: 82.9739 },
    timestamp: '2023-07-15T09:30:00',
    severity: 4,
    description: 'Water level rising rapidly near the ghats. Several streets flooded with knee-deep water.',
    waterLevel: 2.5,
    verified: true,
    verificationCount: 5,
    image: 'https://images.unsplash.com/photo-1630002096170-a2a2a856c5e3'
  },
  {
    id: 2,
    location: 'Patna, Bihar',
    coordinates: { lat: 25.5941, lng: 85.1376 },
    timestamp: '2023-07-14T16:45:00',
    severity: 5,
    description: 'Severe flooding in low-lying areas. Water entered many homes. Need immediate assistance.',
    waterLevel: 3.2,
    verified: true,
    verificationCount: 8,
    image: 'https://images.unsplash.com/photo-1574786198875-88959a75c5cf'
  },
  {
    id: 3,
    location: 'Guwahati, Assam',
    coordinates: { lat: 26.1445, lng: 91.7362 },
    timestamp: '2023-07-15T08:15:00',
    severity: 3,
    description: 'Moderate flooding on main roads. Traffic disrupted. Some areas inaccessible by vehicle.',
    waterLevel: 1.8,
    verified: false,
    verificationCount: 2,
    image: null
  }
];

const API_URL = 'http://localhost:8080/api';
const WS_URL = 'http://localhost:8080/api/ws';

const CommunityReports = () => {
  const theme = useTheme();
  const [reports, setReports] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newReport, setNewReport] = useState({
    title: '',
    description: '',
    alertType: 'FLOODING',
    severity: 'MEDIUM',
    location: {
      coordinates: [0, 0], // [longitude, latitude]
      city: '',
      state: '',
      country: 'India',
      formattedAddress: ''
    },
    imageUrls: []
  });
  const [loading, setLoading] = useState(false);
  const [loadingReports, setLoadingReports] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef(null);
  const stompClient = useRef(null);

  // Convert severity from backend enum to UI scale (1-5)
  const severityToScale = (severity) => {
    switch(severity) {
      case 'CRITICAL': return 5;
      case 'HIGH': return 4;
      case 'MEDIUM': return 3;
      case 'LOW': return 2;
      default: return 1;
    }
  };

  // Convert UI scale (1-5) to backend enum
  const scaleToSeverity = (scale) => {
    switch(scale) {
      case 5: return 'CRITICAL';
      case 4: return 'HIGH';
      case 3: return 'MEDIUM';
      case 2: return 'LOW';
      default: return 'LOW';
    }
  };

  // Connect to WebSocket
  useEffect(() => {
    const connectWebSocket = () => {
      const client = new Client({
        webSocketFactory: () => new SockJS(WS_URL),
        debug: (str) => {
          console.log(str);
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000
      });

      client.onConnect = () => {
        console.log('Connected to WebSocket');

        // Subscribe to new alerts
        client.subscribe('/topic/alerts', (message) => {
          const alert = JSON.parse(message.body);
          setReports(prev => [mapAlertToReport(alert), ...prev]);
        });
      };

      client.onStompError = (frame) => {
        console.error('STOMP error', frame);
      };

      client.activate();
      stompClient.current = client;
    };

    connectWebSocket();

    return () => {
      if (stompClient.current && stompClient.current.connected) {
        stompClient.current.deactivate();
      }
    };
  }, []);

  // Fetch alerts from backend
  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setLoadingReports(true);
        const response = await axios.get(`${API_URL}/public/alerts/high-severity`);
        const alerts = response.data;

        // Map backend alerts to UI reports format
        const mappedReports = alerts.map(mapAlertToReport);
        setReports(mappedReports);
      } catch (err) {
        console.error('Error fetching alerts:', err);
        // Fallback to mock data if API fails
        setReports(mockReports);
      } finally {
        setLoadingReports(false);
      }
    };

    fetchAlerts();
  }, []);

  // Map backend alert to UI report format
  const mapAlertToReport = (alert) => {
    return {
      id: alert.id,
      location: alert.location.formattedAddress || `${alert.location.city}, ${alert.location.state}`,
      coordinates: {
        lat: alert.location.coordinates[1],
        lng: alert.location.coordinates[0]
      },
      timestamp: alert.createdAt,
      severity: severityToScale(alert.severity),
      description: alert.description,
      waterLevel: alert.weatherData?.waterLevel || 1.0,
      verified: alert.verified,
      verificationCount: alert.verificationCount,
      image: alert.imageUrls && alert.imageUrls.length > 0 ? alert.imageUrls[0] : null,
      title: alert.title
    };
  };

  // Animation for the component
  const fadeIn = useSpring({
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { tension: 280, friction: 20 },
    delay: 200
  });

  const handleOpenDialog = () => {
    setOpenDialog(true);
    setNewReport({
      location: '',
      severity: 3,
      description: '',
      waterLevel: 1.0,
    });
    setSelectedImage(null);
    setImagePreview('');
    setError('');
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSuccess(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReport(prev => ({ ...prev, [name]: value }));
  };

  const handleSliderChange = (name) => (e, newValue) => {
    setNewReport(prev => ({ ...prev, [name]: newValue }));
  };

  const handleImageSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitReport = async () => {
    // Validate form
    if (!newReport.location.city) {
      setError('Please enter a location');
      return;
    }

    if (!newReport.description) {
      setError('Please provide a description');
      return;
    }

    if (!newReport.title) {
      setError('Please provide a title');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Prepare the alert data
      const alertData = {
        title: newReport.title,
        description: newReport.description,
        alertType: newReport.alertType,
        severity: newReport.severity,
        location: {
          ...newReport.location,
          // If we don't have real coordinates, use a default for the selected city
          coordinates: newReport.location.coordinates[0] === 0 ? getCityCoordinates(newReport.location.city) : newReport.location.coordinates
        },
        imageUrls: selectedImage ? [imagePreview] : []
      };

      // For demo purposes, we'll use the public API without authentication
      // In a real app, you would use the authenticated endpoint with a JWT token
      const response = await axios.post(`${API_URL}/public/alerts/demo`, alertData);

      // Map the response to our UI format
      const newReportObj = mapAlertToReport(response.data);

      // Add to the list
      setReports(prev => [newReportObj, ...prev]);
      setLoading(false);
      setSuccess(true);

      // Close dialog after showing success message
      setTimeout(() => {
        handleCloseDialog();
      }, 2000);
    } catch (err) {
      console.error('Error submitting report:', err);
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
      setLoading(false);

      // Fallback to mock submission if API fails
      if (process.env.NODE_ENV === 'development') {
        const mockResponse = {
          id: 'mock-' + Date.now(),
          title: newReport.title,
          description: newReport.description,
          alertType: newReport.alertType,
          severity: newReport.severity,
          location: {
            ...newReport.location,
            coordinates: getCityCoordinates(newReport.location.city)
          },
          createdAt: new Date().toISOString(),
          verified: false,
          verificationCount: 0,
          imageUrls: selectedImage ? [imagePreview] : [],
          weatherData: {
            waterLevel: Math.random() * 3 + 0.5
          }
        };

        const newReportObj = mapAlertToReport(mockResponse);
        setReports(prev => [newReportObj, ...prev]);
        setLoading(false);
        setSuccess(true);

        setTimeout(() => {
          handleCloseDialog();
        }, 2000);
      }
    }
  };

  // Helper function to get coordinates for major Indian cities
  const getCityCoordinates = (city) => {
    const cityMap = {
      'Mumbai': [72.8777, 19.0760],
      'Delhi': [77.2090, 28.6139],
      'Bangalore': [77.5946, 12.9716],
      'Chennai': [80.2707, 13.0827],
      'Kolkata': [88.3639, 22.5726],
      'Hyderabad': [78.4867, 17.3850],
      'Pune': [73.8567, 18.5204],
      'Ahmedabad': [72.5714, 23.0225],
      'Varanasi': [82.9739, 25.3176],
      'Patna': [85.1376, 25.5941],
      'Guwahati': [91.7362, 26.1445]
    };

    // Default to Delhi if city not found
    return cityMap[city] || [77.2090, 28.6139];
  };

  const handleVerifyReport = async (id) => {
    try {
      // For demo purposes, we'll use a public endpoint
      // In a real app, this would be an authenticated endpoint
      const response = await axios.post(`${API_URL}/public/alerts/${id}/verify-demo`);

      // Update the report in the UI
      setReports(prev => prev.map(report => {
        if (report.id === id) {
          const updatedReport = mapAlertToReport(response.data);
          return updatedReport;
        }
        return report;
      }));
    } catch (err) {
      console.error('Error verifying report:', err);

      // Fallback to client-side update if API fails
      setReports(prev => prev.map(report => {
        if (report.id === id) {
          const newVerificationCount = report.verificationCount + 1;
          return {
            ...report,
            verificationCount: newVerificationCount,
            verified: newVerificationCount >= 3
          };
        }
        return report;
      }));
    }
  };

  // Format timestamp to readable date
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  // Get severity color
  const getSeverityColor = (severity) => {
    if (severity >= 5) return theme.palette.error.main;
    if (severity >= 4) return theme.palette.error.light;
    if (severity >= 3) return theme.palette.warning.main;
    if (severity >= 2) return theme.palette.warning.light;
    return theme.palette.success.main;
  };

  // Get severity label
  const getSeverityLabel = (severity) => {
    if (severity >= 5) return 'Extreme';
    if (severity >= 4) return 'Severe';
    if (severity >= 3) return 'Moderate';
    if (severity >= 2) return 'Minor';
    return 'Minimal';
  };

  return (
    <animated.div style={fadeIn}>
      <Paper elevation={3} sx={{ p: 3, mb: 4, position: 'relative' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: theme.palette.primary.dark }}>
              Community Flood Reports
            </Typography>
            <Typography variant="body1" paragraph>
              Real-time flood reports from community members. Help others by reporting flooding in your area.
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={handleOpenDialog}
            sx={{
              borderRadius: 8,
              px: 3,
              py: 1.5,
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(255, 0, 110, 0.25)',
              '&:hover': {
                boxShadow: '0 6px 20px rgba(255, 0, 110, 0.35)',
              }
            }}
          >
            Report Flooding
          </Button>
        </Box>

        {loadingReports ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : reports.length === 0 ? (
          <Box sx={{ textAlign: 'center', my: 4, p: 3, bgcolor: 'rgba(0,0,0,0.02)', borderRadius: 2 }}>
            <Typography variant="body1" color="text.secondary">
              No community reports available yet. Be the first to report flooding in your area.
            </Typography>
          </Box>
        ) : (
          <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
            {reports.map((report, index) => (
            <React.Fragment key={report.id}>
              <ListItem
                alignItems="flex-start"
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.02)'
                  }
                }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      bgcolor: getSeverityColor(report.severity),
                      width: 56,
                      height: 56,
                      boxShadow: `0 4px 10px ${getSeverityColor(report.severity)}40`
                    }}
                  >
                    <WaterIcon />
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 0.5 }}>
                      <Typography variant="h6" component="span" sx={{ fontWeight: 600 }}>
                        {report.location}
                      </Typography>
                      {report.verified && (
                        <Tooltip title="Verified by multiple users">
                          <Chip
                            icon={<VerifiedIcon fontSize="small" />}
                            label="Verified"
                            size="small"
                            color="primary"
                            sx={{ fontWeight: 500 }}
                          />
                        </Tooltip>
                      )}
                      <Chip
                        label={`${getSeverityLabel(report.severity)} Flooding`}
                        size="small"
                        sx={{
                          bgcolor: `${getSeverityColor(report.severity)}20`,
                          color: getSeverityColor(report.severity),
                          fontWeight: 500
                        }}
                      />
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.primary" paragraph sx={{ mt: 1 }}>
                        {report.description}
                      </Typography>

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1, alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <AccessTimeIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary', fontSize: '1rem' }} />
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(report.timestamp)}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <WaterIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary', fontSize: '1rem' }} />
                          <Typography variant="body2" color="text.secondary">
                            Water level: {report.waterLevel.toFixed(1)}m
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto' }}>
                          <Button
                            size="small"
                            variant="outlined"
                            color="primary"
                            onClick={() => handleVerifyReport(report.id)}
                            startIcon={<VerifiedIcon fontSize="small" />}
                            sx={{ borderRadius: 4 }}
                          >
                            Verify ({report.verificationCount})
                          </Button>
                        </Box>
                      </Box>

                      {report.image && (
                        <Box
                          component="img"
                          src={report.image}
                          alt="Flood report"
                          sx={{
                            mt: 2,
                            maxHeight: 200,
                            maxWidth: '100%',
                            borderRadius: 1,
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                      )}
                    </Box>
                  }
                />
              </ListItem>
              {index < reports.length - 1 && <Divider variant="inset" component="li" />}
            </React.Fragment>
          ))}
        </List>
        )}

        {/* Report Dialog */}
        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
            }
          }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Typography variant="h5" component="div" sx={{ fontWeight: 600 }}>
              Report Flooding in Your Area
            </Typography>
            <IconButton
              aria-label="close"
              onClick={handleCloseDialog}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8,
                color: theme.palette.grey[500]
              }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Collapse in={success}>
              <Alert
                severity="success"
                sx={{ mb: 2 }}
                action={
                  <IconButton
                    aria-label="close"
                    color="inherit"
                    size="small"
                    onClick={() => setSuccess(false)}
                  >
                    <CloseIcon fontSize="inherit" />
                  </IconButton>
                }
              >
                Thank you! Your flood report has been submitted successfully.
              </Alert>
            </Collapse>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  name="title"
                  label="Alert Title"
                  fullWidth
                  value={newReport.title}
                  onChange={handleInputChange}
                  placeholder="Brief title for your alert"
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="location.city"
                  label="City"
                  fullWidth
                  value={newReport.location.city}
                  onChange={(e) => {
                    setNewReport({
                      ...newReport,
                      location: {
                        ...newReport.location,
                        city: e.target.value,
                        formattedAddress: e.target.value + ', India'
                      }
                    });
                  }}
                  placeholder="Enter city name"
                  InputProps={{
                    startAdornment: <LocationOnIcon color="action" sx={{ mr: 1 }} />
                  }}
                  required
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="location.state"
                  label="State"
                  fullWidth
                  value={newReport.location.state}
                  onChange={(e) => {
                    setNewReport({
                      ...newReport,
                      location: {
                        ...newReport.location,
                        state: e.target.value,
                        formattedAddress: newReport.location.city + ', ' + e.target.value + ', India'
                      }
                    });
                  }}
                  placeholder="Enter state name"
                />
              </Grid>

              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel id="alert-type-label">Alert Type</InputLabel>
                  <Select
                    labelId="alert-type-label"
                    name="alertType"
                    value={newReport.alertType}
                    onChange={handleInputChange}
                    label="Alert Type"
                  >
                    <MenuItem value="FLOODING">Flooding</MenuItem>
                    <MenuItem value="WATER_LEVEL_RISE">Water Level Rise</MenuItem>
                    <MenuItem value="HEAVY_RAINFALL">Heavy Rainfall</MenuItem>
                    <MenuItem value="INFRASTRUCTURE_DAMAGE">Infrastructure Damage</MenuItem>
                    <MenuItem value="ROAD_CLOSURE">Road Closure</MenuItem>
                    <MenuItem value="EVACUATION_NEEDED">Evacuation Needed</MenuItem>
                    <MenuItem value="RESCUE_NEEDED">Rescue Needed</MenuItem>
                    <MenuItem value="SHELTER_AVAILABLE">Shelter Available</MenuItem>
                    <MenuItem value="SUPPLIES_NEEDED">Supplies Needed</MenuItem>
                    <MenuItem value="SUPPLIES_AVAILABLE">Supplies Available</MenuItem>
                    <MenuItem value="OTHER">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Typography gutterBottom>Severity</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Slider
                    value={severityToScale(newReport.severity)}
                    onChange={(e, value) => {
                      setNewReport({
                        ...newReport,
                        severity: scaleToSeverity(value)
                      });
                    }}
                    step={1}
                    marks
                    min={1}
                    max={5}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(value) => getSeverityLabel(value)}
                    sx={{
                      '& .MuiSlider-valueLabel': {
                        backgroundColor: getSeverityColor(severityToScale(newReport.severity)),
                      }
                    }}
                  />
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                  <Typography variant="body2" color="text.secondary">Minimal</Typography>
                  <Typography variant="body2" color="text.secondary">Extreme</Typography>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Description"
                  fullWidth
                  multiline
                  rows={4}
                  value={newReport.description}
                  onChange={handleInputChange}
                  placeholder="Describe the situation in detail"
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Button
                  variant="outlined"
                  component="label"
                  fullWidth
                  sx={{ height: '100%', minHeight: 56 }}
                  startIcon={<PhotoCameraIcon />}
                >
                  {imagePreview ? 'Change Photo' : 'Add Photo'}
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleImageSelect}
                  />
                </Button>
              </Grid>

              {imagePreview && (
                <Grid item xs={12}>
                  <Box sx={{ position: 'relative', width: 'fit-content' }}>
                    <Box
                      component="img"
                      src={imagePreview}
                      alt="Preview"
                      sx={{
                        maxHeight: 200,
                        maxWidth: '100%',
                        borderRadius: 1,
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <IconButton
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: -10,
                        right: -10,
                        bgcolor: 'white',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                      }}
                      onClick={() => {
                        setSelectedImage(null);
                        setImagePreview('');
                      }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Grid>
              )}
            </Grid>

            {loading && (
              <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
                <CircularProgress />
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={handleCloseDialog} color="inherit">
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReport}
              variant="contained"
              color="secondary"
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <WarningIcon />}
            >
              {loading ? 'Submitting...' : 'Submit Report'}
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </animated.div>
  );
};

export default CommunityReports;
