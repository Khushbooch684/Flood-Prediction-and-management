import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Fab,
  Tooltip,
  Zoom,
  Collapse,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Button,
  CircularProgress,
  useTheme
} from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import CloseIcon from '@mui/icons-material/Close';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import DirectionsIcon from '@mui/icons-material/Directions';
import WaterIcon from '@mui/icons-material/Water';
import HomeIcon from '@mui/icons-material/Home';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import { useSpring, animated } from 'react-spring';

// Emergency guidance knowledge base
const emergencyGuidance = {
  "flood": [
    {
      title: "Move to higher ground immediately",
      icon: <DirectionsIcon />,
      description: "If you're in a flood-prone area, evacuate immediately to higher ground. Don't wait for instructions."
    },
    {
      title: "Avoid walking or driving through flood waters",
      icon: <WaterIcon />,
      description: "Just 6 inches of moving water can knock you down, and 1 foot of water can sweep your vehicle away."
    },
    {
      title: "Disconnect utilities if instructed",
      icon: <HomeIcon />,
      description: "If instructed, turn off your gas and electricity to prevent fires and electrical shocks."
    },
    {
      title: "Seek medical attention if needed",
      icon: <LocalHospitalIcon />,
      description: "If you or someone is injured, seek medical attention immediately after reaching a safe location."
    }
  ],
  "evacuation": [
    {
      title: "Follow evacuation routes",
      icon: <DirectionsIcon />,
      description: "Use designated evacuation routes. Avoid shortcuts as they may be blocked."
    },
    {
      title: "Take emergency supplies",
      icon: <InfoIcon />,
      description: "Bring water, food, medications, first aid kit, flashlight, and important documents."
    },
    {
      title: "Secure your home",
      icon: <HomeIcon />,
      description: "Lock doors and windows. Unplug electrical equipment. Take pets with you."
    }
  ],
  "preparation": [
    {
      title: "Create an emergency plan",
      icon: <InfoIcon />,
      description: "Establish meeting points, emergency contacts, and evacuation routes with your family."
    },
    {
      title: "Prepare emergency kit",
      icon: <InfoIcon />,
      description: "Include water, non-perishable food, medications, first aid supplies, flashlight, radio, and batteries."
    },
    {
      title: "Secure important documents",
      icon: <InfoIcon />,
      description: "Keep copies of important documents in a waterproof container or digital backup."
    }
  ],
  "help": [
    {
      title: "Voice commands",
      icon: <MicIcon />,
      description: "Try saying: 'What should I do during a flood?', 'How to evacuate?', 'How to prepare for flooding?'"
    },
    {
      title: "Emergency contacts",
      icon: <InfoIcon />,
      description: "National Emergency Number: 112, Disaster Management: 1078, Ambulance: 108"
    }
  ]
};

const VoiceEmergencyAssistant = () => {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);
  
  // Animation for the assistant panel
  const panelAnimation = useSpring({
    opacity: isOpen ? 1 : 0,
    transform: isOpen ? 'translateY(0)' : 'translateY(20px)',
    config: { tension: 280, friction: 20 }
  });
  
  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setTranscript(transcript);
        processVoiceCommand(transcript);
      };
      
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setError(`Error: ${event.error}. Please try again.`);
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setError('Speech recognition is not supported in your browser.');
    }
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);
  
  // Process voice command
  const processVoiceCommand = (command) => {
    setProcessing(true);
    setError('');
    
    // Simulate processing delay
    setTimeout(() => {
      const lowerCommand = command.toLowerCase();
      
      if (lowerCommand.includes('flood') || lowerCommand.includes('flooding')) {
        setResponse(emergencyGuidance.flood);
      } else if (lowerCommand.includes('evacuat') || lowerCommand.includes('leave')) {
        setResponse(emergencyGuidance.evacuation);
      } else if (lowerCommand.includes('prepar') || lowerCommand.includes('ready') || lowerCommand.includes('plan')) {
        setResponse(emergencyGuidance.preparation);
      } else if (lowerCommand.includes('help') || lowerCommand.includes('assist')) {
        setResponse(emergencyGuidance.help);
      } else {
        setError("I didn't understand that. Try asking about flood guidance, evacuation, or preparation.");
        setResponse(emergencyGuidance.help);
      }
      
      setProcessing(false);
    }, 1000);
  };
  
  // Toggle listening state
  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current.abort();
      setIsListening(false);
    } else {
      setTranscript('');
      setError('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  };
  
  // Toggle assistant panel
  const toggleAssistant = () => {
    setIsOpen(!isOpen);
    if (!isOpen && isListening) {
      recognitionRef.current.abort();
      setIsListening(false);
    }
  };
  
  return (
    <>
      {/* Floating action button */}
      <Tooltip 
        title={isOpen ? "Close emergency assistant" : "Voice Emergency Assistant"} 
        placement="left"
        TransitionComponent={Zoom}
      >
        <Fab
          color="secondary"
          aria-label="emergency assistant"
          sx={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 1000,
            boxShadow: '0 4px 20px rgba(255, 0, 110, 0.25)',
            '&:hover': {
              transform: 'scale(1.05)',
              boxShadow: '0 6px 25px rgba(255, 0, 110, 0.35)',
            },
            transition: 'all 0.3s ease'
          }}
          onClick={toggleAssistant}
        >
          {isOpen ? <CloseIcon /> : <WarningIcon />}
        </Fab>
      </Tooltip>
      
      {/* Assistant panel */}
      <Collapse in={isOpen}>
        <animated.div style={panelAnimation}>
          <Paper
            elevation={4}
            sx={{
              position: 'fixed',
              bottom: 80,
              right: 20,
              width: { xs: 'calc(100% - 40px)', sm: 400 },
              maxWidth: '100%',
              maxHeight: '70vh',
              overflowY: 'auto',
              zIndex: 999,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fe 100%)',
            }}
          >
            <Box sx={{ p: 2, background: theme.palette.secondary.main, color: 'white', borderRadius: '8px 8px 0 0' }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Emergency Voice Assistant
              </Typography>
              <Typography variant="body2">
                Ask for flood emergency guidance using your voice
              </Typography>
            </Box>
            
            <Box sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <IconButton
                  color={isListening ? 'secondary' : 'primary'}
                  onClick={toggleListening}
                  disabled={processing || !recognitionRef.current}
                  sx={{
                    backgroundColor: isListening ? 'rgba(255, 0, 110, 0.1)' : 'rgba(58, 134, 255, 0.1)',
                    mr: 2,
                    transition: 'all 0.3s ease',
                    animation: isListening ? 'pulse 1.5s infinite' : 'none',
                    '@keyframes pulse': {
                      '0%': { boxShadow: '0 0 0 0 rgba(255, 0, 110, 0.4)' },
                      '70%': { boxShadow: '0 0 0 10px rgba(255, 0, 110, 0)' },
                      '100%': { boxShadow: '0 0 0 0 rgba(255, 0, 110, 0)' }
                    }
                  }}
                >
                  {isListening ? <MicIcon /> : <MicOffIcon />}
                </IconButton>
                <Typography variant="body1" sx={{ flexGrow: 1 }}>
                  {isListening ? 'Listening...' : 'Click microphone to speak'}
                </Typography>
                {processing && <CircularProgress size={24} />}
              </Box>
              
              {transcript && (
                <Paper variant="outlined" sx={{ p: 1.5, mb: 2, backgroundColor: 'rgba(0, 0, 0, 0.02)' }}>
                  <Typography variant="body2" color="text.secondary">
                    You said:
                  </Typography>
                  <Typography variant="body1">
                    "{transcript}"
                  </Typography>
                </Paper>
              )}
              
              {error && (
                <Paper sx={{ p: 1.5, mb: 2, backgroundColor: 'rgba(255, 0, 0, 0.05)', borderLeft: '4px solid red' }}>
                  <Typography variant="body2" color="error">
                    {error}
                  </Typography>
                </Paper>
              )}
              
              {response.length > 0 && (
                <>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    Emergency Guidance:
                  </Typography>
                  <List>
                    {response.map((item, index) => (
                      <React.Fragment key={index}>
                        <ListItem alignItems="flex-start">
                          <ListItemIcon sx={{ color: theme.palette.primary.main }}>
                            {item.icon}
                          </ListItemIcon>
                          <ListItemText
                            primary={item.title}
                            secondary={item.description}
                            primaryTypographyProps={{ fontWeight: 600 }}
                          />
                        </ListItem>
                        {index < response.length - 1 && <Divider component="li" />}
                      </React.Fragment>
                    ))}
                  </List>
                </>
              )}
              
              <Button
                variant="outlined"
                color="primary"
                fullWidth
                onClick={() => processVoiceCommand('help')}
                sx={{ mt: 2 }}
              >
                Show Available Commands
              </Button>
            </Box>
          </Paper>
        </animated.div>
      </Collapse>
    </>
  );
};

export default VoiceEmergencyAssistant;
