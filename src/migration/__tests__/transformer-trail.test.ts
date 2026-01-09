import { describe, it, expect } from 'vitest';
import { ASTTransformer } from '../transformer';
import type { ParsedAnimation } from '../types';

describe('ASTTransformer - useTrail Support', () => {
  it('should transform useTrail to array mapping', () => {
    const code = `
      import { useTrail, animated } from '@react-spring/web';
      export const Trail = () => {
        const [trail] = useTrail(3, () => ({ opacity: 1, x: 0 }));
        return (
          <div>
            {trail.map((style, i) => <animated.div key={i} style={style} />)}
          </div>
        );
      };
    `;

    const animations: ParsedAnimation[] = [
      {
        library: 'react-spring',
        type: 'custom',
        target: 'trail',
        properties: [
          { name: 'opacity', value: 1 },
          { name: 'x', value: 0 },
          { name: '__count', value: 3 },
          { name: '__isTrail', value: 1 },
        ],
        config: { duration: 1000, easing: 'easeInOut' },
        location: { file: 'test.tsx', line: 4, column: 25 },
      },
    ];

    const transformer = new ASTTransformer('test.tsx', code, animations);
    const result = transformer.transform();

    expect(result.transformedCode).toContain('const frame = useCurrentFrame()');
    // Check if useTrail is replaced or if we generate the array
    // This expectation assumes a specific implementation strategy
    expect(result.transformedCode).toContain('const trail = new Array(3)');
    expect(result.transformedCode).toContain('interpolate(frame');
  });
});
