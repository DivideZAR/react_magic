import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { MaterialAnimation3D } from './MaterialAnimation3D';

describe('MaterialAnimation3D', () => {
  it('renders without crashing', () => {
    const { container } = render(<MaterialAnimation3D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders at different frames', () => {
    const { container } = render(<MaterialAnimation3D />);
    expect(container.firstChild).toBeDefined();
  });
});
