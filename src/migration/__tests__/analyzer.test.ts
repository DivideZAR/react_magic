import { describe, it, expect } from 'vitest';
import { AnimationAnalyzer } from '../analyzer';
import type { ParsedAnimation } from '../types';

describe('AnimationAnalyzer', () => {
  describe('Framer Motion Detection', () => {
    it('should detect motion.div with animate property', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const FadeIn = () => {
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

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations.length).toBe(1);
      expect(result.animations[0].library).toBe('framer-motion');
      expect(result.animations[0].type).toBe('fade');
    });

    it('should detect slide animation with motion.div', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const SlideIn = () => {
          return (
            <motion.div
              animate={{ x: 100 }}
              transition={{ duration: 1, ease: "easeInOut" }}
            >
              Content
            </motion.div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations.length).toBe(1);
      expect(result.animations[0].type).toBe('slide');
      expect(result.animations[0].properties).toContainEqual(
        expect.objectContaining({ name: 'x', value: 100 })
      );
    });

    it('should detect scale animation', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const ScaleUp = () => {
          return (
            <motion.div
              animate={{ scale: 1.5 }}
              transition={{ duration: 0.5 }}
            >
              Content
            </motion.div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations[0].type).toBe('scale');
      expect(result.animations[0].properties).toContainEqual(
        expect.objectContaining({ name: 'scale', value: 1.5 })
      );
    });

    it('should detect rotate animation', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const Rotate = () => {
          return (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2 }}
            >
              Content
            </motion.div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations[0].type).toBe('rotate');
      expect(result.animations[0].properties).toContainEqual(
        expect.objectContaining({ name: 'rotate', value: 360 })
      );
    });

    it('should detect multiple animations in one component', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const ComplexAnimation = () => {
          return (
            <motion.div
              animate={{ opacity: 1, x: 100, scale: 1.2 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
            >
              Content
            </motion.div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations.length).toBe(1);
      expect(result.animations[0].properties.length).toBe(3);
    });
  });

  describe('GSAP Detection', () => {
    it('should detect gsap.to animation', () => {
      const code = `
        import { gsap } from 'gsap';

        export const GSAPAnimation = () => {
          React.useEffect(() => {
            gsap.to('.element', {
              x: 100,
              duration: 2,
              ease: 'power1.inOut'
            });
          }, []);

          return <div className="element">Content</div>;
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations.length).toBe(1);
      expect(result.animations[0].library).toBe('gsap');
    });

    it('should detect gsap.from animation', () => {
      const code = `
        import { gsap } from 'gsap';

        export const GSAPFromAnimation = () => {
          React.useEffect(() => {
            gsap.from('.element', {
              opacity: 0,
              duration: 1
            });
          }, []);

          return <div className="element">Content</div>;
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations[0].library).toBe('gsap');
    });

    it('should detect gsap.timeline animations', () => {
      const code = `
        import { gsap } from 'gsap';

        export const TimelineAnimation = () => {
          React.useEffect(() => {
            const tl = gsap.timeline();
            tl.to('.box1', { x: 100, duration: 1 })
              .to('.box2', { y: 50, duration: 1 });
          }, []);

          return (
            <div>
              <div className="box1">Box 1</div>
              <div className="box2">Box 2</div>
            </div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations.length).toBe(2);
      expect(result.animations[0].config.delay).toBe(0);
      expect(result.animations[1].config.delay).toBe(1000);
    });
  });

  describe('React Spring Detection', () => {
    it('should detect animated.div with useSpring', () => {
      const code = `
        import { useSpring, animated } from '@react-spring/web';

        export const SpringAnimation = () => {
          const props = useSpring({
            opacity: 1,
            from: { opacity: 0 },
            config: { duration: 1000 }
          });

          return <animated.div style={props}>Content</animated.div>;
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations[0].library).toBe('react-spring');
    });
    it('should detect animated.div with useSpring (requires additional development)', () => {
      const code = `
        import { useSpring, animated } from '@react-spring/web';

        export const SpringComponent = () => {
          const props = useSpring({
            opacity: 1,
            from: { opacity: 0 },
            config: { duration: 1000 }
          });

          return <animated.div style={props}>Content</animated.div>;
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations[0].library).toBe('react-spring');
    });
  });

  describe('CSS Animation Detection', () => {
    it('should detect animation property in style', () => {
      const code = `
        export const CSSAnimation = () => {
          return (
            <div
              style={{
                animation: 'fadeIn 1s ease-in'
              }}
            >
              Content
            </div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(true);
      expect(result.animations[0].library).toBe('css');
      expect(result.animations[0].type).toBe('keyframe');
    });

    it('should warn about CSS transitions', () => {
      const code = `
        export const CSSTransition = () => {
          return (
            <div
              style={{
                transition: 'opacity 0.5s ease'
              }}
            >
              Content
            </div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.warnings.length).toBeGreaterThan(0);
      expect(result.warnings[0]).toContain('CSS transitions');
    });
  });

  describe('No Animations', () => {
    it('should not detect animations in static components', () => {
      const code = `
        export const StaticComponent = () => {
          return (
            <div>
              <h1>Hello</h1>
              <p>Static content</p>
            </div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.hasAnimations).toBe(false);
      expect(result.animations.length).toBe(0);
    });
  });

  describe('Location Tracking', () => {
    it('should track animation location correctly', () => {
      const code = `
        import { motion } from 'framer-motion';

        export const MyAnimation = () => {
          return (
            <motion.div animate={{ opacity: 1 }}>
              Content
            </motion.div>
          );
        };
      `;

      const analyzer = new AnimationAnalyzer('test.tsx', code);
      const result = analyzer.analyze();

      expect(result.animations[0].location).toHaveProperty('file');
      expect(result.animations[0].location).toHaveProperty('line');
      expect(result.animations[0].location).toHaveProperty('column');
    });
  });
});
