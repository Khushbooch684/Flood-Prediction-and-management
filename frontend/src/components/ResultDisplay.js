import React from 'react';
import { Box, Typography, Divider, Chip, Alert, AlertTitle, Paper, useTheme } from '@mui/material';
import { useSpring, animated, useTrail } from 'react-spring';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningIcon from '@mui/icons-material/Warning';
import OpacityIcon from '@mui/icons-material/Opacity';
import TerrainIcon from '@mui/icons-material/Terrain';
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';

// Animated progress circle component
const AnimatedCircularProgress = ({ value, size = 120, thickness = 8, color }) => {
  const theme = useTheme();

  // Calculate the circumference of the circle
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  // Animation for the progress
  const { strokeDashoffset } = useSpring({
    from: { strokeDashoffset: circumference },
    to: { strokeDashoffset: circumference * (1 - value / 100) },
    config: { tension: 120, friction: 14 },
    delay: 300
  });

  const { opacity, transform } = useSpring({
    from: { opacity: 0, transform: 'scale(0.8)' },
    to: { opacity: 1, transform: 'scale(1)' },
    config: { tension: 120, friction: 14 },
    delay: 300
  });

  return (
    <animated.div style={{ opacity, transform }}>
      <Box sx={{ position: 'relative', width: size, height: size, display: 'inline-flex' }}>
        {/* Background circle */}
        <svg width={size} height={size} style={{ position: 'absolute' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={theme.palette.grey[200]}
            strokeWidth={thickness}
          />
        </svg>

        {/* Progress circle */}
        <svg width={size} height={size} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
          <animated.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={thickness}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>

        {/* Center text */}
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column'
          }}
        >
          <Typography variant="h4" component="div" sx={{ fontWeight: 700, color }}>
            {value}
          </Typography>
          <Typography variant="caption" component="div" sx={{ color: theme.palette.text.secondary }}>
            RISK SCORE
          </Typography>
        </Box>
      </Box>
    </animated.div>
  );
};

// Get icon for a risk factor
const getFactorIcon = (factorName) => {
  if (factorName.includes('Rainfall')) return <ThunderstormIcon />;
  if (factorName.includes('Water')) return <OpacityIcon />;
  if (factorName.includes('Elevation')) return <TerrainIcon />;
  if (factorName.includes('Flood')) return <WaterDropIcon />;
  return <WarningIcon />;
};

const ResultDisplay = ({ prediction }) => {
  const theme = useTheme();
  const { prediction: floodPrediction, risk_assessment } = prediction;

  // Animation for the alert
  const alertAnimation = useSpring({
    from: { opacity: 0, transform: 'translateY(-20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { tension: 120, friction: 14 }
  });

  // Animation for risk factors
  const trail = useTrail(risk_assessment.factors.length, {
    from: { opacity: 0, transform: 'translateY(10px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { mass: 1, tension: 120, friction: 14 },
    delay: 600
  });

  // Determine risk color
  const riskColor =
    risk_assessment.risk_level === 'High' ? theme.palette.error.main :
    risk_assessment.risk_level === 'Medium' ? theme.palette.warning.main :
    theme.palette.success.main;

  return (
    <Box>
      <animated.div style={alertAnimation}>
        <Box sx={{ mb: { xs: 3, md: 4 } }}>
          {floodPrediction === 1 ? (
            <Alert
              severity="error"
              icon={<WaterDropIcon fontSize="inherit" />}
              sx={{
                mb: 2,
                borderRadius: { xs: 1.5, sm: 2 },
                boxShadow: '0 8px 24px rgba(255, 89, 94, 0.25)',
                p: { xs: 2, sm: 2.5 },
                '& .MuiAlert-icon': {
                  fontSize: { xs: '1.5rem', sm: '1.75rem' },
                  opacity: 0.9
                },
                animation: 'pulse 2s infinite',
                '@keyframes pulse': {
                  '0%': { boxShadow: '0 8px 24px rgba(255, 89, 94, 0.25)' },
                  '50%': { boxShadow: '0 8px 36px rgba(255, 89, 94, 0.4)' },
                  '100%': { boxShadow: '0 8px 24px rgba(255, 89, 94, 0.25)' }
                }
              }}
            >
              <AlertTitle sx={{
                fontWeight: 700,
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                mb: 1
              }}>
                High Flood Risk Detected
              </AlertTitle>
              <Typography variant="body1" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                Based on the provided data, there is a <strong>high risk of flooding</strong> in this area.
                Take necessary precautions and monitor weather conditions closely.
                {prediction.accurate_data && (
                  <Box component="span" sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
                    This prediction is based on accurate historical flood data for this location.
                  </Box>
                )}
              </Typography>
            </Alert>
          ) : (
            <Alert
              severity="success"
              icon={<CheckCircleIcon fontSize="inherit" />}
              sx={{
                mb: 2,
                borderRadius: { xs: 1.5, sm: 2 },
                boxShadow: '0 8px 24px rgba(6, 214, 160, 0.2)',
                p: { xs: 2, sm: 2.5 },
                '& .MuiAlert-icon': {
                  fontSize: { xs: '1.5rem', sm: '1.75rem' },
                  opacity: 0.9
                }
              }}
            >
              <AlertTitle sx={{
                fontWeight: 700,
                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                mb: 1
              }}>
                Low Flood Risk Detected
              </AlertTitle>
              <Typography variant="body1" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                Based on the provided data, there is a <strong>low risk of flooding</strong> in this area.
                Continue to monitor weather conditions for any changes.
                {prediction.accurate_data && (
                  <Box component="span" sx={{ display: 'block', mt: 1, fontStyle: 'italic' }}>
                    This prediction is based on accurate historical flood data for this location.
                  </Box>
                )}
              </Typography>
            </Alert>
          )}
        </Box>
      </animated.div>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: { xs: 4, md: 5 },
          gap: { xs: 3, md: 4 },
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
          bgcolor: 'rgba(58, 134, 255, 0.03)',
          border: '1px solid rgba(58, 134, 255, 0.1)',
          boxShadow: '0 4px 20px rgba(58, 134, 255, 0.05)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '150px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(76,201,240,0.08) 0%, rgba(0,0,0,0) 70%)',
            borderRadius: '0 0 0 100%',
            zIndex: 0
          }}
        />

        <Box sx={{
          textAlign: { xs: 'center', md: 'left' },
          mb: { xs: 2, md: 0 },
          position: 'relative',
          zIndex: 1,
          width: { xs: '100%', md: '60%' }
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, justifyContent: { xs: 'center', md: 'flex-start' } }}>
            <Box
              sx={{
                mr: 1.5,
                p: 1,
                borderRadius: 1.5,
                bgcolor: 'rgba(58, 134, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <WaterDropIcon sx={{ color: theme.palette.primary.main }} />
            </Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: theme.palette.primary.main,
              }}
            >
              Risk Assessment
            </Typography>
          </Box>

          <Typography
            variant="body1"
            paragraph
            sx={{
              color: theme.palette.text.secondary,
              fontSize: { xs: '0.9rem', sm: '1rem' },
              maxWidth: '600px',
              mx: { xs: 'auto', md: 0 }
            }}
          >
            The overall flood risk is calculated based on multiple environmental factors including rainfall, water levels,
            elevation, and historical flood data.
            {prediction.accurate_data && " For Indian cities, we incorporate historical flood records and real-time weather data."}
          </Typography>

          <Box sx={{
            mt: 2,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1.5,
            justifyContent: { xs: 'center', md: 'flex-start' }
          }}>
            <Chip
              label={risk_assessment.risk_level}
              color={
                risk_assessment.risk_level === 'High' ? 'error' :
                risk_assessment.risk_level === 'Medium' ? 'warning' : 'success'
              }
              sx={{
                fontWeight: 'bold',
                fontSize: { xs: '0.9rem', sm: '1rem' },
                py: 2.5,
                px: 2,
                borderRadius: 6,
                boxShadow: `0 8px 16px ${
                  risk_assessment.risk_level === 'High' ? 'rgba(255, 89, 94, 0.25)' :
                  risk_assessment.risk_level === 'Medium' ? 'rgba(251, 86, 7, 0.25)' :
                  'rgba(6, 214, 160, 0.25)'
                }`
              }}
            />

            {prediction.accurate_data && (
              <Chip
                label="Accurate Data"
                color="info"
                icon={<CheckCircleIcon />}
                sx={{
                  fontWeight: 'bold',
                  fontSize: { xs: '0.9rem', sm: '1rem' },
                  py: 2.5,
                  px: 2,
                  borderRadius: 6,
                  boxShadow: '0 8px 16px rgba(76, 201, 240, 0.25)'
                }}
              />
            )}
          </Box>
        </Box>

        <Box sx={{
          display: 'flex',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 1,
          p: { xs: 2, sm: 3 },
          bgcolor: 'rgba(255, 255, 255, 0.7)',
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)'
        }}>
          <AnimatedCircularProgress
            value={risk_assessment.risk_score}
            color={riskColor}
            size={150}
            thickness={10}
          />
        </Box>
      </Box>

      <Divider sx={{ my: 3, borderColor: 'rgba(0, 0, 0, 0.08)' }} />

      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Box
            sx={{
              mr: 1.5,
              p: 1,
              borderRadius: 1.5,
              bgcolor: 'rgba(255, 89, 94, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <WarningIcon sx={{ color: theme.palette.secondary.main }} />
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: theme.palette.secondary.main,
            }}
          >
            Key Risk Factors
          </Typography>
        </Box>

        {risk_assessment.factors.length > 0 ? (
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)'
            },
            gap: { xs: 2, sm: 2.5, md: 3 }
          }}>
            {trail.map((style, index) => {
              const factor = risk_assessment.factors[index];
              const factorColor =
                factor.impact === 'Very High' ? theme.palette.error.main :
                factor.impact === 'High' ? theme.palette.warning.main :
                factor.impact === 'Medium' ? theme.palette.info.main :
                theme.palette.success.main;

              return (
                <animated.div key={index} style={style}>
                  <Paper
                    elevation={2}
                    sx={{
                      p: { xs: 2, md: 2.5 },
                      borderRadius: 2,
                      height: '100%',
                      position: 'relative',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'all 0.3s ease',
                      '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '4px',
                        background: factorColor,
                      },
                      '&:hover': {
                        transform: 'translateY(-3px)',
                        boxShadow: `0 12px 28px ${factorColor}20`
                      }
                    }}
                  >
                    <Box sx={{
                      display: 'flex',
                      alignItems: 'center',
                      mb: 1.5,
                      pb: 1.5,
                      borderBottom: '1px solid rgba(0,0,0,0.05)'
                    }}>
                      <Box sx={{
                        mr: 1.5,
                        color: 'white',
                        bgcolor: factorColor,
                        borderRadius: '50%',
                        width: 36,
                        height: 36,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: `0 4px 12px ${factorColor}40`
                      }}>
                        {getFactorIcon(factor.factor)}
                      </Box>
                      <Typography
                        variant="subtitle1"
                        fontWeight="bold"
                        sx={{
                          fontSize: { xs: '0.9rem', sm: '1rem' },
                          color: theme.palette.text.primary
                        }}
                      >
                        {factor.factor}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 600,
                          fontSize: { xs: '1.1rem', sm: '1.25rem' },
                          color: factorColor
                        }}
                      >
                        {typeof factor.value === 'number' ? factor.value.toFixed(1) : factor.value}
                      </Typography>

                      <Chip
                        label={factor.impact}
                        size="small"
                        sx={{
                          fontSize: '0.75rem',
                          height: 24,
                          backgroundColor: `${factorColor}15`,
                          color: factorColor,
                          fontWeight: 'bold',
                          borderRadius: 1
                        }}
                      />
                    </Box>

                    {factor.threshold && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mt: 'auto',
                          pt: 1,
                          fontSize: { xs: '0.75rem', sm: '0.8rem' },
                          borderTop: '1px dashed rgba(0,0,0,0.05)'
                        }}
                      >
                        Threshold: <strong>{factor.threshold}</strong>
                      </Typography>
                    )}
                  </Paper>
                </animated.div>
              );
            })}
          </Box>
        ) : (
          <Box
            sx={{
              p: 3,
              borderRadius: 2,
              bgcolor: 'rgba(0,0,0,0.02)',
              textAlign: 'center',
              border: '1px dashed rgba(0,0,0,0.1)'
            }}
          >
            <Typography variant="body1" color="text.secondary">
              No significant risk factors identified.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ResultDisplay;
