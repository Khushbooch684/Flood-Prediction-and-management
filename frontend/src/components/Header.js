import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  useTheme,
  useMediaQuery,
  IconButton,
  Menu,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import MenuIcon from '@mui/icons-material/Menu';
import InfoIcon from '@mui/icons-material/Info';
import DescriptionIcon from '@mui/icons-material/Description';
import HomeIcon from '@mui/icons-material/Home';
import { useSpring, animated } from 'react-spring';

const AnimatedWaterDrop = () => {
  const [isAnimating, setIsAnimating] = useState(false);

  const dropAnimation = useSpring({
    transform: isAnimating ? 'translateY(10px)' : 'translateY(0px)',
    config: { tension: 300, friction: 10 },
    loop: { reverse: true }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(prev => !prev);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <animated.div style={dropAnimation}>
      <WaterDropIcon
        sx={{
          fontSize: 28,
          color: '#ffffff',
          filter: 'drop-shadow(0 0 5px rgba(76, 201, 240, 0.5))'
        }}
      />
    </animated.div>
  );
};

const Header = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const logoAnimation = useSpring({
    from: { opacity: 0, transform: 'translateX(-20px)' },
    to: { opacity: 1, transform: 'translateX(0)' },
    config: { tension: 280, friction: 20 },
    delay: 200
  });

  const buttonAnimation = useSpring({
    from: { opacity: 0, transform: 'translateY(-10px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { tension: 280, friction: 20 },
    delay: 400
  });

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background: 'linear-gradient(90deg, #3A86FF 0%, #4CC9F0 100%)',
        boxShadow: '0 4px 20px rgba(58, 134, 255, 0.15)'
      }}
    >
      <Toolbar sx={{ py: 1 }}>
        <animated.div style={logoAnimation}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Box sx={{ mr: 2, display: 'flex', alignItems: 'center' }}>
              <AnimatedWaterDrop />
            </Box>
            <Typography
              variant="h6"
              component="div"
              sx={{
                flexGrow: 1,
                fontWeight: 700,
                letterSpacing: '0.5px',
                textShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            >
              Flood Risk Prediction
            </Typography>
          </Box>
        </animated.div>

        <Box sx={{ flexGrow: 1 }} />

        {isMobile ? (
          <>
            <IconButton
              color="inherit"
              edge="end"
              onClick={toggleMobileMenu}
              sx={{
                ml: 2,
                '&:hover': {
                  background: 'rgba(255,255,255,0.1)'
                }
              }}
            >
              <MenuIcon />
            </IconButton>

            <Drawer
              anchor="right"
              open={mobileMenuOpen}
              onClose={toggleMobileMenu}
              PaperProps={{
                sx: {
                  width: 240,
                  background: 'linear-gradient(135deg, #3A86FF 0%, #4CC9F0 100%)',
                  color: '#fff'
                }
              }}
            >
              <Box sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Menu
                </Typography>
                <Divider sx={{ backgroundColor: 'rgba(255,255,255,0.2)' }} />
                <List>
                  <ListItem
                    button
                    sx={{
                      borderRadius: 2,
                      mb: 1,
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '2px solid rgba(26, 32, 44, 0.2)',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 1)',
                        border: '2px solid #1a202c',
                        transform: 'translateX(6px)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                      }
                    }}
                  >
                    <ListItemIcon sx={{ color: '#1a202c' }}>
                      <HomeIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="Home"
                      sx={{
                        '& .MuiListItemText-primary': {
                          color: '#1a202c',
                          fontWeight: 700,
                          fontSize: '16px'
                        }
                      }}
                    />
                  </ListItem>
                  <ListItem
                    button
                    sx={{
                      borderRadius: 2,
                      mb: 1,
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '2px solid rgba(26, 32, 44, 0.2)',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 1)',
                        border: '2px solid #1a202c',
                        transform: 'translateX(6px)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                      }
                    }}
                  >
                    <ListItemIcon sx={{ color: '#1a202c' }}>
                      <InfoIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="About"
                      sx={{
                        '& .MuiListItemText-primary': {
                          color: '#1a202c',
                          fontWeight: 700,
                          fontSize: '16px'
                        }
                      }}
                    />
                  </ListItem>
                  <ListItem
                    button
                    sx={{
                      borderRadius: 2,
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '2px solid rgba(26, 32, 44, 0.2)',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        backgroundColor: 'rgba(255, 255, 255, 1)',
                        border: '2px solid #1a202c',
                        transform: 'translateX(6px)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                      }
                    }}
                  >
                    <ListItemIcon sx={{ color: '#1a202c' }}>
                      <DescriptionIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="Documentation"
                      sx={{
                        '& .MuiListItemText-primary': {
                          color: '#1a202c',
                          fontWeight: 700,
                          fontSize: '16px'
                        }
                      }}
                    />
                  </ListItem>
                </List>
              </Box>
            </Drawer>
          </>
        ) : (
          <animated.div style={buttonAnimation}>
            <Box>
              <Button
                sx={{
                  mx: 1,
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  color: '#1a202c',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '2px solid rgba(26, 32, 44, 0.2)',
                  backdropFilter: 'blur(10px)',
                  textShadow: 'none',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    border: '2px solid #1a202c',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.25)',
                    color: '#1a202c'
                  },
                  '&:active': {
                    transform: 'translateY(0px)',
                    backgroundColor: 'rgba(240, 244, 248, 1)'
                  }
                }}
                startIcon={<HomeIcon sx={{ color: '#1a202c', fontSize: '20px' }} />}
              >
                Home
              </Button>
              <Button
                sx={{
                  mx: 1,
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  color: '#1a202c',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '2px solid rgba(26, 32, 44, 0.2)',
                  backdropFilter: 'blur(10px)',
                  textShadow: 'none',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    border: '2px solid #1a202c',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.25)',
                    color: '#1a202c'
                  },
                  '&:active': {
                    transform: 'translateY(0px)',
                    backgroundColor: 'rgba(240, 244, 248, 1)'
                  }
                }}
                startIcon={<InfoIcon sx={{ color: '#1a202c', fontSize: '20px' }} />}
              >
                About
              </Button>
              <Button
                sx={{
                  mx: 1,
                  fontWeight: 700,
                  borderRadius: 2,
                  px: 3,
                  py: 1,
                  color: '#1a202c',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: '2px solid rgba(26, 32, 44, 0.2)',
                  backdropFilter: 'blur(10px)',
                  textShadow: 'none',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    border: '2px solid #1a202c',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.25)',
                    color: '#1a202c'
                  },
                  '&:active': {
                    transform: 'translateY(0px)',
                    backgroundColor: 'rgba(240, 244, 248, 1)'
                  }
                }}
                startIcon={<DescriptionIcon sx={{ color: '#1a202c', fontSize: '20px' }} />}
                onClick={handleMenuClick}
              >
                Documentation
              </Button>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                PaperProps={{
                  elevation: 8,
                  sx: {
                    borderRadius: 3,
                    mt: 1,
                    background: 'rgba(255, 255, 255, 0.98)',
                    backdropFilter: 'blur(20px)',
                    border: '2px solid rgba(26, 32, 44, 0.2)',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.2)',
                    '& .MuiMenuItem-root': {
                      color: '#1a202c',
                      fontWeight: 600,
                      padding: '12px 20px',
                      borderRadius: 2,
                      margin: '4px 8px',
                      transition: 'all 0.3s ease',
                      fontSize: '15px',
                      '&:hover': {
                        backgroundColor: 'rgba(58, 134, 255, 0.1)',
                        transform: 'translateX(4px)',
                        boxShadow: '0 4px 12px rgba(58, 134, 255, 0.2)',
                        border: '1px solid rgba(58, 134, 255, 0.3)'
                      }
                    }
                  }
                }}
              >
                <MenuItem onClick={handleMenuClose}>API Documentation</MenuItem>
                <MenuItem onClick={handleMenuClose}>User Guide</MenuItem>
                <MenuItem onClick={handleMenuClose}>Model Information</MenuItem>
              </Menu>
            </Box>
          </animated.div>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
