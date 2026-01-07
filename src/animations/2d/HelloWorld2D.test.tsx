import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { HelloWorld2D } from './HelloWorld2D';
import { SpinningSquare2D } from './SpinningSquare2D';

describe('2D Animations', () => {
  it('renders HelloWorld2D', () => {
    const { container } = render(<HelloWorld2D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders SpinningSquare2D', () => {
    const { container } = render(<SpinningSquare2D />);
    expect(container.firstChild).toBeDefined();
  });
});
