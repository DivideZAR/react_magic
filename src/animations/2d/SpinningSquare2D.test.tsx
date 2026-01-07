import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { SpinningSquare2D } from './SpinningSquare2D';

describe('SpinningSquare2D', () => {
  it('renders without crashing', () => {
    const { container } = render(<SpinningSquare2D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders spinning square correctly', () => {
    const { container } = render(<SpinningSquare2D />);

    const square = container.firstChild as HTMLElement;
    expect(square).toBeDefined();
    expect(square?.tagName).toBe('DIV');

    // Check if square has rotation transform
    const style = (square as HTMLElement).style;
    expect(style.transform).toBeTruthy();
  });

  it('has correct dimensions', () => {
    const { container } = render(<SpinningSquare2D />);

    const square = container.firstChild as HTMLElement;
    expect(square).toBeDefined();
    const style = (square as HTMLElement).style;
    expect(style.width).toBe('800px');
    expect(style.height).toBe('600px');
  });

  it('has correct animation properties', () => {
    const { container } = render(<SpinningSquare2D />);

    const square = container.firstChild as HTMLElement;
    const style = (square as HTMLElement).style;

    // Should have backgroundColor, transform, and opacity
    expect(style.backgroundColor).toBeTruthy();
    expect(style.transform).toBeTruthy();
    expect(style.opacity).toBeTruthy();
  });
});
