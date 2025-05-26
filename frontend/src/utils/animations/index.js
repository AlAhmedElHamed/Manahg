/**
 * Animation utilities for the CourseFunnels application
 * This file contains reusable animation configurations and helper functions
 */

// Common animation durations
export const DURATIONS = {
  VERY_FAST: 150,
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 800
};

// Common animation easings
export const EASINGS = {
  // Standard
  LINEAR: 'linear',
  EASE: 'ease',
  EASE_IN: 'ease-in',
  EASE_OUT: 'ease-out',
  EASE_IN_OUT: 'ease-in-out',
  
  // Cubic bezier presets
  SWIFT: 'cubic-bezier(0.55, 0, 0.1, 1)',
  BOUNCE: 'cubic-bezier(0.68, -0.55, 0.27, 1.55)',
  SMOOTH: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  DECELERATE: 'cubic-bezier(0, 0, 0.2, 1)',
  ACCELERATE: 'cubic-bezier(0.4, 0, 1, 1)'
};

// Page transition variants for framer-motion
export const pageTransitionVariants = {
  initial: {
    opacity: 0,
    y: 8
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: EASINGS.DECELERATE
    }
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.2,
      ease: EASINGS.ACCELERATE
    }
  }
};

// Staggered children animation for lists
export const staggeredListVariants = {
  initial: {
    opacity: 0,
    y: 20
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      when: 'beforeChildren',
      staggerChildren: 0.1
    }
  },
  exit: {
    opacity: 0,
    transition: {
      when: 'afterChildren',
      staggerChildren: 0.05,
      staggerDirection: -1
    }
  }
};

// Modal/dialog animation variants
export const modalVariants = {
  initial: {
    opacity: 0,
    scale: 0.95
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: EASINGS.SWIFT
    }
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    transition: {
      duration: 0.2,
      ease: EASINGS.ACCELERATE
    }
  }
};

// Backdrop/overlay animation variants
export const backdropVariants = {
  initial: {
    opacity: 0
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.2
    }
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.2,
      delay: 0.1
    }
  }
};

// Slide-in animation variants (for sidebars, drawers, etc.)
export const slideInVariants = (direction = 'right') => {
  const xValue = direction === 'left' ? '-100%' : direction === 'right' ? '100%' : 0;
  const yValue = direction === 'top' ? '-100%' : direction === 'bottom' ? '100%' : 0;
  
  return {
    initial: {
      x: xValue,
      y: yValue,
      opacity: 0
    },
    animate: {
      x: 0,
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: EASINGS.SWIFT
      }
    },
    exit: {
      x: xValue,
      y: yValue,
      opacity: 0,
      transition: {
        duration: 0.2,
        ease: EASINGS.ACCELERATE
      }
    }
  };
};

// Loading spinner animation variants
export const spinnerVariants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      ease: EASINGS.LINEAR,
      repeat: Infinity
    }
  }
};

// Progress indicator animation
export const progressVariants = {
  initial: {
    width: '0%'
  },
  animate: (progress) => ({
    width: `${progress}%`,
    transition: {
      duration: 0.4,
      ease: EASINGS.EASE_OUT
    }
  })
};

// Fade animation variants
export const fadeVariants = {
  initial: {
    opacity: 0
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.3
    }
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.2
    }
  }
};

// Helper function to create CSS transition string
export const createTransition = (
  properties = ['all'],
  duration = DURATIONS.NORMAL,
  easing = EASINGS.EASE,
  delay = 0
) => {
  const props = Array.isArray(properties) ? properties : [properties];
  return props
    .map(prop => `${prop} ${duration}ms ${easing} ${delay}ms`)
    .join(', ');
};

// Helper function to create CSS animation string
export const createAnimation = (
  name,
  duration = DURATIONS.NORMAL,
  easing = EASINGS.EASE,
  delay = 0,
  iterationCount = 1,
  direction = 'normal',
  fillMode = 'both'
) => {
  return `${name} ${duration}ms ${easing} ${delay}ms ${iterationCount} ${direction} ${fillMode}`;
};

// Helper function to create keyframe animation name with unique hash
export const createKeyframes = (name, keyframesCSS) => {
  const styleElement = document.createElement('style');
  styleElement.textContent = `@keyframes ${name} { ${keyframesCSS} }`;
  document.head.appendChild(styleElement);
  return name;
};
