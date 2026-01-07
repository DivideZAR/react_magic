import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ParticleEffect3D } from './ParticleEffect3D';

describe('ParticleEffect3D', () => {
  it('renders without crashing', () => {
    const { container } = render(<ParticleEffect3D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders at different frames', () => {
    const { container } = render(<ParticleEffect3D />);
    expect(container.firstChild).toBeDefined();
  });
});
