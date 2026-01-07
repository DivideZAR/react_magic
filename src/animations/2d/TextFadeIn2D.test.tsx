import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { TextFadeIn2D } from './TextFadeIn2D';

describe('TextFadeIn2D', () => {
  it('renders without crashing', () => {
    const { container } = render(<TextFadeIn2D />);
    expect(container.firstChild).toBeDefined();
  });

  it('renders container with correct structure', () => {
    const { container } = render(<TextFadeIn2D />);

    const mainDiv = container.firstChild as HTMLElement;
    expect(mainDiv).toBeDefined();
    expect(mainDiv?.tagName).toBe('DIV');

    // Should have correct background color and flex layout
    const style = (mainDiv as HTMLElement).style;
    expect(style.backgroundColor).toBe('#16213e');
    expect(style.display).toBe('flex');
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.flexDirection).toBe('column');
  });

  it('renders multiple text elements', () => {
    const { container } = render(<TextFadeIn2D />);

    const textElements = container.querySelectorAll('[data-testid="animated-text"]');
    expect(textElements.length).toBe(4); // "Welcome to", "React Magic", "2D Animation System", and frame counter
  });

  it('has correct fade animations', () => {
    const { container } = render(<TextFadeIn2D />);

    // Check that Fade components are used
    const fadeComponents = container.querySelectorAll('[data-testid="fade-component"]');
    expect(fadeComponents.length).toBe(3); // Three fade components for three text animations
  });

  it('uses Sequence components correctly', () => {
    const { container } = render(<TextFadeIn2D />);

    // Check that Sequence components are rendered
    const sequenceComponents = container.querySelectorAll('[data-testid="sequence-component"]');
    expect(sequenceComponents.length).toBe(2); // Two sequences after the first text
  });

  it('displays frame counter', () => {
    const { container } = render(<TextFadeIn2D />);

    // Look for the frame counter text (should contain "Frame: X")
    const frameTexts = Array.from(container.querySelectorAll('*')).filter(
      (el) => el.textContent && el.textContent.includes('Frame:')
    );
    expect(frameTexts.length).toBeGreaterThan(0);
  });

  it('has correct text content', () => {
    const { container } = render(<TextFadeIn2D />);

    const allText = container.textContent || '';
    expect(allText).toContain('Welcome to');
    expect(allText).toContain('React Magic');
    expect(allText).toContain('2D Animation System');
  });

  it('has correct positioning', () => {
    const { container } = render(<TextFadeIn2D />);

    // Check that the frame counter is positioned absolutely
    const frameCounter = container.querySelector('[style*="position: absolute"]');
    expect(frameCounter).toBeTruthy();

    const style = (frameCounter as HTMLElement).style;
    expect(style.position).toBe('absolute');
    expect(style.bottom).toBe('50px');
    expect(style.right).toBe('50px');
  });
});
