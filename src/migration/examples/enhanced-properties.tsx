import React from 'react';
import { motion } from 'framer-motion';

export const EnhancedExample = () => {
  return (
    <motion.div
      animate={{
        backgroundColor: '#ff0000',
        borderRadius: 20,
        skewX: 10,
        x: 100,
      }}
      transition={{ duration: 1 }}
      style={{ width: 100, height: 100, background: '#000' }}
    >
      Enhanced Properties
    </motion.div>
  );
};
