import React from 'react';
import { useSpring, animated } from 'react-spring';
import useScrollAnimation from '../../hooks/useScrollAnimation';
import { Box } from '@mui/material';

/**
 * FadeIn - Fades in an element when it enters the viewport
 */
export const FadeIn = ({ children, delay = 0, duration = 1000, ...props }) => {
  const { ref, isVisible } = useScrollAnimation({
    threshold: 0.1,
    delay
  });
  
  const animation = useSpring({
    opacity: isVisible ? 1 : 0,
    config: { duration }
  });
  
  return (
    <animated.div ref={ref} style={animation} {...props}>
      {children}
    </animated.div>
  );
};

/**
 * SlideUp - Slides up an element when it enters the viewport
 */
export const SlideUp = ({ children, delay = 0, distance = 50, duration = 1000, ...props }) => {
  const { ref, isVisible } = useScrollAnimation({
    threshold: 0.1,
    delay
  });
  
  const animation = useSpring({
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translateY(0px)' : `translateY(${distance}px)`,
    config: { duration }
  });
  
  return (
    <animated.div ref={ref} style={animation} {...props}>
      {children}
    </animated.div>
  );
};

/**
 * SlideIn - Slides in an element from the left or right
 */
export const SlideIn = ({ children, direction = 'left', delay = 0, distance = 50, duration = 1000, ...props }) => {
  const { ref, isVisible } = useScrollAnimation({
    threshold: 0.1,
    delay
  });
  
  const animation = useSpring({
    opacity: isVisible ? 1 : 0,
    transform: isVisible 
      ? 'translateX(0px)' 
      : `translateX(${direction === 'left' ? -distance : distance}px)`,
    config: { duration }
  });
  
  return (
    <animated.div ref={ref} style={animation} {...props}>
      {children}
    </animated.div>
  );
};

/**
 * ScaleIn - Scales in an element when it enters the viewport
 */
export const ScaleIn = ({ children, delay = 0, duration = 1000, ...props }) => {
  const { ref, isVisible } = useScrollAnimation({
    threshold: 0.1,
    delay
  });
  
  const animation = useSpring({
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'scale(1)' : 'scale(0.8)',
    config: { duration }
  });
  
  return (
    <animated.div ref={ref} style={animation} {...props}>
      {children}
    </animated.div>
  );
};

/**
 * Stagger - Creates a staggered animation for child elements
 */
export const Stagger = ({ children, staggerDelay = 100, baseDelay = 0, animation = 'fade', ...props }) => {
  // Clone children and add animation with increasing delays
  const staggeredChildren = React.Children.map(children, (child, index) => {
    if (!React.isValidElement(child)) return child;
    
    const delay = baseDelay + (index * staggerDelay);
    
    // Choose animation type
    switch (animation) {
      case 'slide-up':
        return (
          <SlideUp delay={delay} {...props}>
            {child}
          </SlideUp>
        );
      case 'slide-in':
        return (
          <SlideIn delay={delay} {...props}>
            {child}
          </SlideIn>
        );
      case 'scale':
        return (
          <ScaleIn delay={delay} {...props}>
            {child}
          </ScaleIn>
        );
      case 'fade':
      default:
        return (
          <FadeIn delay={delay} {...props}>
            {child}
          </FadeIn>
        );
    }
  });
  
  return <>{staggeredChildren}</>;
};

/**
 * AnimatedPulse - Creates a pulsing animation
 */
export const AnimatedPulse = ({ children, ...props }) => {
  const animation = useSpring({
    from: { transform: 'scale(1)' },
    to: async (next) => {
      while (true) {
        await next({ transform: 'scale(1.05)' });
        await next({ transform: 'scale(1)' });
      }
    },
    config: { duration: 1500 }
  });
  
  return (
    <animated.div style={animation} {...props}>
      {children}
    </animated.div>
  );
};

/**
 * AnimatedWave - Creates a wave animation for loading states
 */
export const AnimatedWave = ({ color = 'rgba(58, 134, 255, 0.2)', ...props }) => {
  const animation = useSpring({
    from: { backgroundPosition: '0% 50%' },
    to: async (next) => {
      while (true) {
        await next({ backgroundPosition: '100% 50%' });
        await next({ backgroundPosition: '0% 50%' });
      }
    },
    config: { duration: 3000 }
  });
  
  return (
    <animated.div 
      style={{
        ...animation,
        background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
        backgroundSize: '200% 100%',
        width: '100%',
        height: '100%',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 0,
        borderRadius: 'inherit'
      }}
      {...props}
    />
  );
};

/**
 * LoadingPulse - Creates a loading pulse animation
 */
export const LoadingPulse = ({ width = '100%', height = '100px', borderRadius = '8px', ...props }) => {
  const pulseAnimation = useSpring({
    from: { opacity: 0.6 },
    to: async (next) => {
      while (true) {
        await next({ opacity: 0.8 });
        await next({ opacity: 0.6 });
      }
    },
    config: { duration: 1000 }
  });
  
  return (
    <Box sx={{ position: 'relative', width, height, borderRadius, overflow: 'hidden' }} {...props}>
      <animated.div 
        style={{
          ...pulseAnimation,
          backgroundColor: 'rgba(0, 0, 0, 0.1)',
          width: '100%',
          height: '100%',
          position: 'absolute'
        }}
      />
      <AnimatedWave />
    </Box>
  );
};

export default {
  FadeIn,
  SlideUp,
  SlideIn,
  ScaleIn,
  Stagger,
  AnimatedPulse,
  AnimatedWave,
  LoadingPulse
};
