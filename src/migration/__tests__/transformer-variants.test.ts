import { describe, it, expect } from 'vitest';
import { ASTTransformer } from '../transformer';
import type { ParsedAnimation } from '../types';

describe('ASTTransformer - Variants Support', () => {
  it('should transform motion.div with variants to div with Remotion hooks', () => {
    const code = `
      import { motion } from 'framer-motion';
      const variants = { visible: { opacity: 1 } };
      export const App = () => {
        return <motion.div variants={variants} animate="visible">Content</motion.div>;
      };
    `;

    const animations: ParsedAnimation[] = [
      {
        library: 'framer-motion',
        type: 'fade',
        target: 'motion.div',
        properties: [{ name: 'opacity', value: 1 }],
        config: { duration: 500, easing: 'easeInOut' },
        location: { file: 'test.tsx', line: 5, column: 16 },
      },
    ];

    const transformer = new ASTTransformer('test.tsx', code, animations);
    const result = transformer.transform();

    expect(result.transformedCode).toContain(
      'import { useCurrentFrame, interpolate, interpolateColors } from "remotion"'
    );
    expect(result.transformedCode).toContain('const frame = useCurrentFrame()');
    expect(result.transformedCode).toContain(
      'const opacity = interpolate(frame, [0, 15], [1, 1], {'
    );
    expect(result.transformedCode).toContain('<div');
    expect(result.transformedCode).not.toContain('variants=');
    expect(result.transformedCode).not.toContain('animate=');
  });
});
