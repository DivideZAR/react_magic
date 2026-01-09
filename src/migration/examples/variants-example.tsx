import React from 'react';
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0, x: -100 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: 'easeOut' },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: 'backOut' },
  },
};

export const VariantExample: React.FC = () => {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      style={{ padding: '20px', background: '#f0f0f0' }}
    >
      <motion.h1 variants={itemVariants}>Variant Animation</motion.h1>
      <motion.p variants={itemVariants}>This should be migrated to Remotion.</motion.p>
    </motion.div>
  );
};
