import { describe, it, expect } from 'vitest';
import { ASTTransformer } from '../transformer';
import type { ParsedAnimation } from '../types';

function transformCode(code: string, animations: ParsedAnimation[], fps: number = 30) {
  const transformer = new ASTTransformer('test.tsx', code, animations, fps);
  return transformer.transform();
}

describe('ASTTransformer', () => {
  describe('Framer Motion Transformation', () => {
    it('should transform motion.div to div', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyComponent = () => {
          return <motion.div animate={{ opacity: 1 }}>Content</motion.div>;
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'framer-motion',
          type: 'fade',
          target: 'motion.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
          ],
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).not.toContain('<motion.div');
      expect(result.transformedCode).toContain('<div');
      expect(result.changes).toContainEqual(
        expect.stringContaining('Removed framer-motion import')
      );
    });

    it('should remove animate and transition props', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyComponent = () => {
          return (
            <motion.div
              animate={{ opacity: 1 }}
              transition={{ duration: 2 }}
            >
              Content
            </motion.div>
          );
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'framer-motion',
          type: 'fade',
          target: 'motion.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
          ],
          config: {
            duration: 2000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).not.toContain('animate=');
      expect(result.transformedCode).not.toContain('transition=');
    });

    it('should add useCurrentFrame hook to function', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyComponent = () => {
          return <motion.div animate={{ opacity: 1 }}>Content</motion.div>;
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'framer-motion',
          type: 'fade',
          target: 'motion.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
          ],
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).toContain('useCurrentFrame()');
    });

    it('should add interpolation code', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyComponent = () => {
          return <motion.div animate={{ opacity: 1 }}>Content</motion.div>;
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'framer-motion',
          type: 'fade',
          target: 'motion.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
          ],
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).toContain('const opacity = interpolate');
    });

    it('should transform style attributes correctly', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyComponent = () => {
          return (
            <motion.div
              animate={{ opacity: 1, x: 100 }}
              style={{ color: 'red' }}
            >
              Content
            </motion.div>
          );
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'framer-motion',
          type: 'custom',
          target: 'motion.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
            {
              name: 'x',
              value: 100,
            },
          ],
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).toContain('color');
    });
  });

  describe('GSAP Transformation', () => {
    it('should remove gsap calls', () => {
      const code = `
        import { gsap } from 'gsap';

        export const MyComponent = () => {
          React.useEffect(() => {
            gsap.to('.element', { x: 100, duration: 2 });
          }, []);

          return <div className="element">Content</div>;
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'gsap',
          type: 'slide',
          target: '.element',
          properties: [
            {
              name: 'x',
              value: 100,
            },
          ],
          config: {
            duration: 2000,
            easing: 'power1.inOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.changes).toContainEqual(
        expect.stringContaining('Removed gsap import')
      );
    });
  });

  describe('React Spring Transformation', () => {
    it('should transform animated.div to div', () => {
      const code = `
        import { animated } from '@react-spring/web';

        export const MyComponent = () => {
          const props = useSpring({ opacity: 1 });

          return <animated.div style={props}>Content</animated.div>;
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'react-spring',
          type: 'fade',
          target: 'animated.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
          ],
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).not.toContain('<animated.div');
      expect(result.transformedCode).toContain('<div');
    });
  });

  describe('CSS Animation Transformation', () => {
    it('should remove animation properties from style', () => {
      const code = `
        export const MyComponent = () => {
          return (
            <div
              style={{
                animation: 'fadeIn 1s ease-in',
                color: 'red'
              }}
            >
              Content
            </div>
          );
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'css',
          type: 'keyframe',
          target: 'div',
          properties: [
            {
              name: 'animation',
              value: 'fadeIn',
            },
          ],
          config: {
            duration: 1000,
            easing: 'ease-in',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).not.toContain('animation:');
    });
  });

  describe('Arrow Function Transformation', () => {
    it('should transform arrow functions', () => {
      const code = `
        export const MyComponent = () => (
          <motion.div animate={{ opacity: 1 }}>
            Content
          </motion.div>
        );
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'framer-motion',
          type: 'fade',
          target: 'motion.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
          ],
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.transformedCode).toContain('useCurrentFrame()');
    });
  });

  describe('Change Tracking', () => {
    it('should track all changes made', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyComponent = () => {
          return <motion.div animate={{ opacity: 1 }}>Content</motion.div>;
        };
      `;

      const animations: ParsedAnimation[] = [
        {
          library: 'framer-motion',
          type: 'fade',
          target: 'motion.div',
          properties: [
            {
              name: 'opacity',
              value: 1,
            },
          ],
          config: {
            duration: 1000,
            easing: 'easeInOut',
          },
          location: {
            file: 'test.tsx',
            line: 1,
            column: 1,
          },
        },
      ];

      const result = transformCode(code, animations, 30);

      expect(result.changes.length).toBeGreaterThan(0);
      expect(result.originalCode).toBe(code);
    });
  });

  describe('Empty Animations', () => {
    it('should handle empty animations array', () => {
      const code = `
        export const MyComponent = () => {
          return <div>Content</div>;
        };
      `;

      const result = transformCode(code, [], 30);

      expect(result.transformedCode).toBe(code);
      expect(result.changes.length).toBe(0);
    });
  });
});
