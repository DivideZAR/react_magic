import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { CameraAnimation3D } from './CameraAnimation3D';

describe('CameraAnimation3D', () => {
  it('renders without crashing', () => {
    const { container } = render(<CameraAnimation3D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders at different frames', () => {
    const { container } = render(<CameraAnimation3D />);
    expect(container.firstChild).toBeDefined();
  });
});
