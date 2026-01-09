import { describe, it, expect } from 'vitest';
import { AnimationAnalyzer } from '../analyzer';

describe('AnimationAnalyzer - Variants Support', () => {
  it('should detect motion.div with variants', () => {
    const code = `
      import { motion } from 'framer-motion';

      const variants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1 }
      };

      export const VariantComponent = () => {
        return (
          <motion.div
            variants={variants}
            initial="hidden"
            animate="visible"
          >
            Content
          </motion.div>
        );
      };
    `;

    const analyzer = new AnimationAnalyzer('test.tsx', code);
    const result = analyzer.analyze();

    expect(result.hasAnimations).toBe(true);
    expect(result.animations[0].library).toBe('framer-motion');
  });

  it('should extract properties from variants object', () => {
    const code = `
      import { motion } from 'framer-motion';

      const variants = {
        hidden: { opacity: 0, x: -100 },
        visible: { opacity: 1, x: 0, transition: { duration: 0.8 } }
      };

      export const VariantComponent = () => {
        return (
          <motion.div
            variants={variants}
            initial="hidden"
            animate="visible"
          >
            Content
          </motion.div>
        );
      };
    `;

    const analyzer = new AnimationAnalyzer('test.tsx', code);
    const result = analyzer.analyze();

    expect(result.hasAnimations).toBe(true);
    const anim = result.animations[0];
    expect(anim.properties).toContainEqual(expect.objectContaining({ name: 'opacity', value: 1 }));
    expect(anim.properties).toContainEqual(expect.objectContaining({ name: 'x', value: 0 }));
    expect(anim.config.duration).toBe(800);
  });
});
