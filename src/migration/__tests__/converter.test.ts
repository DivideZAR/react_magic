import { describe, it, expect, beforeEach } from 'vitest';
import { AnimationConverter } from '../converter';
import type { ParsedAnimation } from '../types';

describe('AnimationConverter', () => {
  let converter: AnimationConverter;

  beforeEach(() => {
    converter = new AnimationConverter(30);
  });

  describe('Fade Animation Conversion', () => {
    it('should convert Framer Motion fade animation to Remotion', () => {
      const animation: ParsedAnimation = {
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
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('useCurrentFrame()');
      expect(result.transformedCode).toContain('interpolate(');
      expect(result.transformedCode).toContain('const opacity');
      expect(result.changes).toContain(
        'Converted fade animation for motion.div to Remotion interpolate()'
      );
    });

    it('should calculate correct frame count from duration', () => {
      const animation: ParsedAnimation = {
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
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('[0, 60]');
    });

    it('should handle delay correctly', () => {
      const animation: ParsedAnimation = {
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
          delay: 500,
        },
        location: {
          file: 'test.tsx',
          line: 1,
          column: 1,
        },
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('[15, 45]');
    });
  });

  describe('Slide Animation Conversion', () => {
    it('should convert X-axis slide animation', () => {
      const animation: ParsedAnimation = {
        library: 'framer-motion',
        type: 'slide',
        target: 'motion.div',
        properties: [
          {
            name: 'x',
            value: 100,
            unit: 'px',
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
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('const x');
      expect(result.transformedCode).toContain('translateX');
    });

    it('should convert Y-axis slide animation', () => {
      const animation: ParsedAnimation = {
        library: 'framer-motion',
        type: 'slide',
        target: 'motion.div',
        properties: [
          {
            name: 'y',
            value: 50,
            unit: 'px',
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
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('const y');
      expect(result.transformedCode).toContain('translateY');
    });

    it('should convert bidirectional slide animation', () => {
      const animation: ParsedAnimation = {
        library: 'framer-motion',
        type: 'slide',
        target: 'motion.div',
        properties: [
          {
            name: 'x',
            value: 100,
            unit: 'px',
          },
          {
            name: 'y',
            value: 50,
            unit: 'px',
          },
        ],
        config: {
          duration: 1500,
          easing: 'easeInOut',
        },
        location: {
          file: 'test.tsx',
          line: 1,
          column: 1,
        },
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('const x');
      expect(result.transformedCode).toContain('const y');
      expect(result.transformedCode).toContain('translateX');
      expect(result.transformedCode).toContain('translateY');
    });
  });

  describe('Scale Animation Conversion', () => {
    it('should convert scale animation', () => {
      const animation: ParsedAnimation = {
        library: 'framer-motion',
        type: 'scale',
        target: 'motion.div',
        properties: [
          {
            name: 'scale',
            value: 1.5,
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
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('const scale');
      expect(result.transformedCode).toContain('scale(${scale})');
    });
  });

  describe('Rotate Animation Conversion', () => {
    it('should convert rotate animation', () => {
      const animation: ParsedAnimation = {
        library: 'framer-motion',
        type: 'rotate',
        target: 'motion.div',
        properties: [
          {
            name: 'rotate',
            value: 360,
            unit: 'deg',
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
      };

      const result = converter.convert([animation]);

      expect(result.transformedCode).toContain('const rotation');
      expect(result.transformedCode).toContain('rotate(${rotation}deg)');
    });
  });

  describe('Import Statement Generation', () => {
    it('should generate basic import for fade animation', () => {
      const animation: ParsedAnimation = {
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
          easing: 'linear',
        },
        location: {
          file: 'test.tsx',
          line: 1,
          column: 1,
        },
      };

      const imports = converter.generateImportStatements([animation]);

      expect(imports).toContain("import { useCurrentFrame } from 'remotion'");
      expect(imports).toContain("import { interpolate } from 'remotion'");
    });

    it('should include easing function imports', () => {
      const animation: ParsedAnimation = {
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
      };

      const imports = converter.generateImportStatements([animation]);

      expect(imports).toContain('easeInOut');
    });
  });

  describe('Composition Wrapper Generation', () => {
    it('should generate complete composition wrapper', () => {
      const animation: ParsedAnimation = {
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
      };

      const originalCode = '<motion.div animate={{ opacity: 1 }}>Content</motion.div>';
      const wrapper = converter.generateCompositionWrapper(
        'MyAnimation',
        [animation],
        originalCode
      );

      expect(wrapper).toContain('export const MyAnimation: React.FC = () => {');
      expect(wrapper).toContain("import { useCurrentFrame } from 'remotion'");
      expect(wrapper).toContain('useCurrentFrame()');
      expect(wrapper).toContain('interpolate');
    });
  });

  describe('Multiple Animations', () => {
    it('should convert multiple animations', () => {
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
        {
          library: 'framer-motion',
          type: 'scale',
          target: 'motion.div',
          properties: [
            {
              name: 'scale',
              value: 1.5,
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

      const result = converter.convert(animations);

      expect(result.changes.length).toBe(2);
      expect(result.transformedCode).toContain('const opacity');
      expect(result.transformedCode).toContain('const scale');
    });
  });

  describe('Empty Animations', () => {
    it('should handle empty animations array', () => {
      const result = converter.convert([]);

      expect(result.transformedCode).toBe('');
      expect(result.changes.length).toBe(0);
    });
  });

  describe('Custom FPS', () => {
    it('should calculate frames based on custom FPS', () => {
      const converter60 = new AnimationConverter(60);
      const animation: ParsedAnimation = {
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
      };

      const result = converter60.convert([animation]);

      expect(result.transformedCode).toContain('[0, 120]');
    });
  });
});
