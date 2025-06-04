/**
 * Neuromorphic design utilities for consistent styling across the application
 */

// Base neuromorphic shadow effect
export const getNeuromorphicShadow = (color = '#f0f4f8', intensity = 1, inset = false) => {
  const lightShadow = `rgba(255, 255, 255, ${0.5 * intensity})`;
  const darkShadow = `rgba(174, 174, 192, ${0.3 * intensity})`;
  const insetPrefix = inset ? 'inset ' : '';

  return `
    ${insetPrefix}6px 6px 12px ${darkShadow},
    ${insetPrefix}-6px -6px 12px ${lightShadow}
  `;
};

// Pressed effect for buttons and interactive elements
export const getPressedEffect = (color = '#f0f4f8') => {
  return `
    inset 4px 4px 8px rgba(174, 174, 192, 0.3),
    inset -4px -4px 8px rgba(255, 255, 255, 0.5)
  `;
};

// Neuromorphic styles for different component types
export const neuromorphicStyles = {
  // Card style
  card: {
    backgroundColor: '#f0f4f8',
    borderRadius: '16px',
    boxShadow: getNeuromorphicShadow(),
    transition: 'all 0.3s ease',
    border: 'none',
    '&:hover': {
      boxShadow: getNeuromorphicShadow('#f0f4f8', 1.2),
    }
  },

  // Button style
  button: {
    backgroundColor: '#f0f4f8',
    borderRadius: '12px',
    boxShadow: getNeuromorphicShadow(),
    transition: 'all 0.2s ease',
    border: 'none',
    '&:hover': {
      boxShadow: getNeuromorphicShadow('#f0f4f8', 1.2),
    },
    '&:active': {
      boxShadow: getPressedEffect(),
    }
  },

  // Input field style
  input: {
    backgroundColor: '#f0f4f8',
    borderRadius: '12px',
    boxShadow: `inset 2px 2px 5px rgba(174, 174, 192, 0.2),
                inset -2px -2px 5px rgba(255, 255, 255, 0.7)`,
    border: 'none',
    transition: 'all 0.3s ease',
    '&:focus': {
      boxShadow: `inset 4px 4px 8px rgba(174, 174, 192, 0.3),
                  inset -4px -4px 8px rgba(255, 255, 255, 0.5)`,
      outline: 'none'
    }
  },

  // Toggle/switch style
  toggle: {
    backgroundColor: '#f0f4f8',
    borderRadius: '24px',
    boxShadow: getNeuromorphicShadow(),
    '& .MuiSwitch-thumb': {
      boxShadow: '2px 2px 4px rgba(174, 174, 192, 0.3)',
    }
  },

  // Slider style
  slider: {
    '& .MuiSlider-thumb': {
      backgroundColor: '#f0f4f8',
      boxShadow: getNeuromorphicShadow('#f0f4f8', 0.8),
    },
    '& .MuiSlider-track': {
      boxShadow: 'inset 1px 1px 2px rgba(174, 174, 192, 0.3)',
    },
    '& .MuiSlider-rail': {
      boxShadow: 'inset 2px 2px 4px rgba(174, 174, 192, 0.3), inset -2px -2px 4px rgba(255, 255, 255, 0.5)',
    }
  },

  // Container style
  container: {
    backgroundColor: '#e6eef8',
    borderRadius: '24px',
    padding: '24px',
    boxShadow: `
      inset 1px 1px 2px rgba(255, 255, 255, 0.5),
      inset -1px -1px 2px rgba(174, 174, 192, 0.3)
    `
  }
};

// Generate neuromorphic color palette
export const getNeuromorphicPalette = (baseColor = '#3a86ff') => {
  return {
    primary: {
      main: baseColor,
      light: '#e6eef8',
      dark: '#2a6bc9',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#4cc9f0',
      light: '#e6f7fc',
      dark: '#3aa8cc',
      contrastText: '#ffffff'
    },
    error: {
      main: '#ff595e',
      light: '#ffeeee',
      dark: '#d04649',
      contrastText: '#ffffff'
    },
    warning: {
      main: '#ff9f1c',
      light: '#fff4e6',
      dark: '#d18016',
      contrastText: '#ffffff'
    },
    success: {
      main: '#06d6a0',
      light: '#e6f9f5',
      dark: '#05b184',
      contrastText: '#ffffff'
    },
    background: {
      default: '#e6eef8',
      paper: '#f0f4f8'
    },
    text: {
      primary: '#1a202c',
      secondary: '#2d3748',
      disabled: '#718096',
      contrast: '#ffffff'
    }
  };
};
