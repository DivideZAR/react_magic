import React from 'react';
import { motion } from 'framer-motion';

export const SVGExample = () => {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100">
      <motion.circle
        cx="50"
        cy="50"
        r="40"
        animate={{
          fill: '#00ff00',
          stroke: '#ff0000',
          strokeWidth: 5,
          pathLength: 1,
        }}
        initial={{
          fill: '#ffffff',
          stroke: '#000000',
          strokeWidth: 1,
          pathLength: 0,
        }}
        transition={{ duration: 2 }}
      />
    </svg>
  );
};
