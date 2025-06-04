import React from 'react';
import { Box, Typography } from '@mui/material';
import { useSpring, animated } from 'react-spring';

const LoadingAnimation = ({ theme }) => {
  const loadingAnimation = useSpring({
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { tension: 280, friction: 20 }
  });

  return (
    <animated.div style={loadingAnimation}>
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 8 }}>
        <Box sx={{ position: 'relative', width: 120, height: 120 }}>
          {/* Outer ring */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              border: '4px solid transparent',
              borderTopColor: theme.palette.primary.main,
              borderRightColor: 'rgba(58, 134, 255, 0.2)',
              animation: 'spin 2s cubic-bezier(0.68, -0.55, 0.27, 1.55) infinite',
              '@keyframes spin': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(360deg)' }
              }
            }}
          />
          {/* Middle ring */}
          <Box
            sx={{
              position: 'absolute',
              top: 15,
              left: 15,
              width: 'calc(100% - 30px)',
              height: 'calc(100% - 30px)',
              borderRadius: '50%',
              border: '4px solid transparent',
              borderTopColor: theme.palette.secondary.main,
              borderLeftColor: 'rgba(255, 89, 94, 0.2)',
              animation: 'spin-reverse 1.5s cubic-bezier(0.68, -0.55, 0.27, 1.55) infinite',
              '@keyframes spin-reverse': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(-360deg)' }
              }
            }}
          />
          {/* Inner ring with pulsing effect */}
          <Box
            sx={{
              position: 'absolute',
              top: 35,
              left: 35,
              width: 'calc(100% - 70px)',
              height: 'calc(100% - 70px)',
              borderRadius: '50%',
              backgroundColor: 'rgba(76, 201, 240, 0.3)',
              animation: 'pulse 1.5s ease-in-out infinite alternate',
              '@keyframes pulse': {
                '0%': { transform: 'scale(0.8)', opacity: 0.5 },
                '100%': { transform: 'scale(1.1)', opacity: 0.8 }
              }
            }}
          />
          {/* Water drop icon */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'white',
              fontSize: '2rem',
              animation: 'float 2s ease-in-out infinite',
              '@keyframes float': {
                '0%': { transform: 'translate(-50%, -50%)' },
                '50%': { transform: 'translate(-50%, -60%)' },
                '100%': { transform: 'translate(-50%, -50%)' }
              }
            }}
          >
            💧
          </Box>
        </Box>
        <Typography 
          variant="h5" 
          sx={{ 
            mt: 3, 
            color: theme.palette.primary.main, 
            fontWeight: 600,
            background: 'linear-gradient(45deg, #3A86FF 30%, #4CC9F0 90%)',
            backgroundClip: 'text',
            textFillColor: 'transparent',
          }}
        >
          Analyzing flood data...
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            mt: 1, 
            color: theme.palette.text.secondary,
            animation: 'fade 2s infinite alternate',
            '@keyframes fade': {
              '0%': { opacity: 0.6 },
              '100%': { opacity: 1 }
            }
          }}
        >
          Calculating risk factors based on your inputs
        </Typography>
      </Box>
    </animated.div>
  );
};

export default LoadingAnimation;
