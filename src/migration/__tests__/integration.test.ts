import { describe, it, expect } from 'vitest';
import { AnimationAnalyzer } from '../analyzer';
import { AnimationConverter } from '../converter';
import { ASTTransformer } from '../transformer';
import type { ParsedAnimation } from '../types';

function transformCode(code: string, animations: ParsedAnimation[], fps: number = 30) {
  const transformer = new ASTTransformer('test.tsx', code, animations, fps);
  return transformer.transform();
}

describe('Migration Integration Tests', () => {
  describe('Complete Framer Motion Migration', () => {
    it('should migrate a complete Framer Motion component to Remotion', () => {
      const originalCode = `
        import { motion } from 'framer-motion';
        import React from 'react';

        export const FadeInComponent: React.FC = () => {
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 2, ease: "easeInOut" }}
              style={{ color: 'red' }}
            >
              Animated Content
            </motion.div>
          );
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', originalCode).analyze();
      expect(analysisResult.hasAnimations).toBe(true);

      const converter = new AnimationConverter(30);
      const transformResult = transformCode(
        originalCode,
        analysisResult.animations,
        30
      );

      expect(transformResult.transformedCode).toContain('useCurrentFrame()');
      expect(transformResult.transformedCode).toContain('interpolate');
      expect(transformResult.transformedCode).not.toContain('<motion.div');
      expect(transformResult.transformedCode).toContain('<div');
      expect(transformResult.transformedCode).not.toContain("import { motion }");
    });
  });

  describe('GSAP Migration', () => {
    it('should migrate a GSAP animation to Remotion', () => {
      const originalCode = `
        import { gsap } from 'gsap';
        import React from 'react';

        export const GSAPComponent: React.FC = () => {
          React.useEffect(() => {
            gsap.to('.box', {
              x: 200,
              duration: 2,
              ease: 'power1.inOut'
            });
          }, []);

          return <div className="box">Animated Box</div>;
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', originalCode).analyze();
      expect(analysisResult.hasAnimations).toBe(true);
      expect(analysisResult.animations[0].library).toBe('gsap');
    });
  });

  describe('React Spring Migration', () => {
    it('should migrate a React Spring animation to Remotion', () => {
      const originalCode = `
        import { useSpring, animated } from '@react-spring/web';
        import React from 'react';

        export const SpringComponent: React.FC = () => {
          const props = useSpring({
            opacity: 1,
            from: { opacity: 0 },
            config: { duration: 1000 }
          });

          return <animated.div style={props}>Animated Content</animated.div>;
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', originalCode).analyze();
      expect(analysisResult.hasAnimations).toBe(true);
      expect(analysisResult.animations[0].library).toBe('react-spring');
    });
  });

  describe('CSS Animation Migration', () => {
    it('should detect CSS animations', () => {
      const originalCode = `
        import React from 'react';

        export const CSSComponent: React.FC = () => {
          return (
            <div
              style={{
                animation: 'fadeIn 2s ease-in-out'
              }}
            >
              Animated Content
            </div>
          );
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', originalCode).analyze();
      expect(analysisResult.hasAnimations).toBe(true);
      expect(analysisResult.animations[0].library).toBe('css');
    });
  });

  describe('Complex Multi-Animation Migration', () => {
    it('should migrate multiple animations in a single component', () => {
      const originalCode = `
        import { motion } from 'framer-motion';
        import React from 'react';

        export const ComplexComponent: React.FC = () => {
          return (
            <div>
              <motion.div animate={{ opacity: 1 }} transition={{ duration: 1 }}>
                Fade In
              </motion.div>
              <motion.div animate={{ x: 100 }} transition={{ duration: 1.5 }}>
                Slide Right
              </motion.div>
              <motion.div animate={{ scale: 1.2 }} transition={{ duration: 2 }}>
                Scale Up
              </motion.div>
            </div>
          );
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', originalCode).analyze();
      expect(analysisResult.hasAnimations).toBe(true);
      expect(analysisResult.animations.length).toBe(3);
    });
  });

  describe('Migration with Different FPS', () => {
    it('should calculate correct frames for 60 FPS', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyComponent = () => {
          return (
            <motion.div animate={{ opacity: 1 }} transition={{ duration: 2 }}>
              Content
            </motion.div>
          );
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', code).analyze();
      const converter = new AnimationConverter(60);
      const result = converter.convert(analysisResult.animations);

      expect(result.transformedCode).toContain('[0, 120]');
    });
  });

  describe('Error Handling', () => {
    it('should handle files with no animations', () => {
      const code = `
        import React from 'react';

        export const StaticComponent: React.FC = () => {
          return <div>Static Content</div>;
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', code).analyze();
      expect(analysisResult.hasAnimations).toBe(false);
    });

    it('should handle malformed code gracefully', () => {
      const malformedCode = `
        import { motion } from 'framer-motion';

        export const BrokenComponent = () => {
          return <motion.div animate={ opacity: 1 }>
            Content
          </motion.div>;
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', malformedCode).analyze();
      expect(analysisResult.hasAnimations).toBe(false);
    });
  });

  describe('Library Filtering', () => {
    it('should filter animations by library type', () => {
      const code = `
        import { motion } from 'framer-motion';
        import { animated } from '@react-spring/web';

        export const MixedComponent = () => {
          return (
            <div>
              <motion.div animate={{ opacity: 1 }}>Framer Motion</motion.div>
              <animated.div style={{ opacity: 1 }}>React Spring</animated.div>
            </div>
          );
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', code).analyze();
      expect(analysisResult.animations.length).toBe(2);

      const framerMotionAnimations = analysisResult.animations.filter(
        (a) => a.library === 'framer-motion'
      );
      expect(framerMotionAnimations.length).toBe(1);
    });
  });

  describe('Before/After Code Comparison', () => {
    it('should produce valid Remotion code from Framer Motion', () => {
      const originalCode = `
        import { motion } from 'framer-motion';

        export const FadeIn = () => {
          return (
            <motion.div animate={{ opacity: 1 }} transition={{ duration: 1 }}>
              Content
            </motion.div>
          );
        };
      `;

      const analysisResult = new AnimationAnalyzer('test.tsx', originalCode).analyze();
      const transformResult = transformCode(
        originalCode,
        analysisResult.animations,
        30
      );

      const expectedPatterns = [
        'useCurrentFrame()',
        'interpolate',
        'const opacity',
        'opacity={opacity}',
      ];

      expectedPatterns.forEach((pattern) => {
        expect(transformResult.transformedCode).toContain(pattern);
      });
    });
  });
});
