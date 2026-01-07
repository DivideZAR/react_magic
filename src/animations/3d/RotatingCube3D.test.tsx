import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { RotatingCube3D } from './RotatingCube3D';
import { FloatingSphere3D } from './FloatingSphere3D';

describe('3D Animations', () => {
  it('renders RotatingCube3D', () => {
    const { container } = render(<RotatingCube3D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders FloatingSphere3D', () => {
    const { container } = render(<FloatingSphere3D />);
    expect(container.firstChild).toBeDefined();
  });
});
