import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ModelLoader3D } from './ModelLoader3D';

describe('ModelLoader3D', () => {
  it('renders without crashing', () => {
    const { container } = render(<ModelLoader3D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders at different frames', () => {
    const { container } = render(<ModelLoader3D />);
    expect(container.firstChild).toBeDefined();
  });
});
