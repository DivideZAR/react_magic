import React from 'react';

// Note: These are example files showing the original animation code
// In a real project, these would have the actual imports

export const FadeInSample: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2, ease: 'easeInOut' }}
      style={{ color: 'white' }}
    >
      This is a fade-in animation using Framer Motion
    </motion.div>
  );
};

export const SlideInSample: React.FC = () => {
  return (
    <motion.div
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      transition={{ duration: 1.5, ease: 'easeOut' }}
    >
      This is a slide-in animation
    </motion.div>
  );
};

export const ScaleUpSample: React.FC = () => {
  return (
    <motion.div
      initial={{ scale: 0.5 }}
      animate={{ scale: 1.2 }}
      transition={{ duration: 1, delay: 0.5 }}
    >
      This is a scale-up animation with delay
    </motion.div>
  );
};

export const RotateSample: React.FC = () => {
  return (
    <motion.div
      initial={{ rotate: 0 }}
      animate={{ rotate: 360 }}
      transition={{ duration: 2, ease: 'easeInOut' }}
    >
      This is a rotate animation
    </motion.div>
  );
};

export const ComplexAnimationSample: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -100, scale: 0.8 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{
        duration: 2,
        ease: 'easeInOut',
        delay: 0.3,
      }}
    >
      This is a complex animation with multiple properties
    </motion.div>
  );
};
