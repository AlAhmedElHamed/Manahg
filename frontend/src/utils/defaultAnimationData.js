/**
 * Default animation data for the CourseFunnels application
 * This file provides animation constants and configurations without mock data dependencies
 */

// Duration constants (in ms)
export const DURATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  VERY_SLOW: 800
};

// Easing functions
export const EASINGS = {
  LINEAR: 'linear',
  EASE: 'ease',
  EASE_IN: 'ease-in',
  EASE_OUT: 'ease-out',
  EASE_IN_OUT: 'ease-in-out',
  SWIFT: 'cubic-bezier(0.55, 0, 0.1, 1)',
  ACCELERATE: 'cubic-bezier(0.4, 0, 1, 1)'
};

// Page transition variants
export const pageTransitionVariants = {
  initial: {
    opacity: 0,
    y: 10
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: EASINGS.SWIFT
    }
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: 0.2,
      ease: EASINGS.ACCELERATE
    }
  }
};

// Staggered list item variants
export const staggeredListVariants = {
  initial: {
    opacity: 0,
    y: 20
  },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      staggerChildren: 0.05,
      staggerDirection: -1
    }
  }
};

// Modal animation variants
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
    scale: 0.95,
    transition: {
      duration: 0.2,
      ease: EASINGS.ACCELERATE
    }
  }
};

// Backdrop animation variants
export const backdropVariants = {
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
      duration: 0.2,
      delay: 0.1
    }
  }
};

// Spinner animation variants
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

// Progress bar animation variants
export const progressVariants = {
  initial: {
    width: '0%'
  },
  animate: width => ({
    width: `${width}%`,
    transition: {
      duration: 0.5,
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
