import { 
  DURATIONS, 
  EASINGS, 
  pageTransitionVariants, 
  staggeredListVariants, 
  modalVariants, 
  backdropVariants,
  spinnerVariants,
  progressVariants,
  fadeVariants
} from '../defaultAnimationData';

/**
 * Animation utilities for the CourseFunnels application
 * This file contains reusable animation configurations and helper functions
 */

// Page
const pageTransitionVariants = {
  initial: {
    opacity: 0,
    x: 300,
    scale: 0.5
  },
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: DURATIONS.NORMAL,
      ease: EASINGS.ACCELERATE
    }
  },
  exit: {
    opacity: 0,
    x: 300,
    scale: 0.5,
    transition: {
      duration: DURATIONS.NORMAL,
      ease: EASINGS.ACCELERATE
    }
  }
};

// Staggered list
const staggeredListVariants = {
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1
    }
  },
  hidden: {
    opacity: 0,
    x: -300,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1
    }
  }
};

// Modal
const modalVariants = {
  initial: {
    opacity: 0,
    scale: 0.5
  },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATIONS.NORMAL,
      ease: EASINGS.ACCELERATE
    }
  },
  exit: {
    opacity: 0,
    scale: 0.5,
    transition: {
      duration: DURATIONS.NORMAL,
      ease: EASINGS.ACCELERATE
    }
  }
};

// Backdrop
const backdropVariants = {
  initial: {
    opacity: 0
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.2,
      delay: 0.1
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

// Spinner
const spinnerVariants = {
  animate: {
    rotate: 360,
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: EASINGS.LINEAR
    }
  }
};

// Progress
const progressVariants = {
  animate: {
    width: '100%',
    transition: {
      duration: 2,
      ease: EASINGS.EASE_OUT
    }
  }
};

// Fade
const fadeVariants = {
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
      duration: 0.2
    }
  }
};

// Export all animation variants
export {
  DURATIONS,
  EASINGS,
  pageTransitionVariants,
  staggeredListVariants,
  modalVariants,
  backdropVariants,
  spinnerVariants,
  progressVariants,
  fadeVariants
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
