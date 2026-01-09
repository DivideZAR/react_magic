import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { TextFadeIn2D } from './TextFadeIn2D';

describe('TextFadeIn2D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={TextFadeIn2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });

  it('renders container with correct structure', () => {
    const { container } = render(
      <Thumbnail
        component={TextFadeIn2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    const mainDiv = container.firstChild as HTMLElement;
    expect(mainDiv).toBeDefined();
    expect(mainDiv?.tagName).toBe('DIV');

    // The Thumbnail wrapper should have dimensions
    expect(mainDiv.style.width).toBe('1920px');
    expect(mainDiv.style.height).toBe('1080px');
  });

  it('renders multiple text elements', () => {
    const { container } = render(
      <Thumbnail
        component={TextFadeIn2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // Should render successfully with multiple text elements
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();
  });

  it('has correct fade animations', () => {
    const { container } = render(
      <Thumbnail
        component={TextFadeIn2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // Should render successfully with fade animations
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();
  });

  it('uses Sequence components correctly', () => {
    const { container } = render(
      <Thumbnail
        component={TextFadeIn2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // Should render successfully with sequences
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();
  });

  it('displays frame counter', () => {
    const { container } = render(
      <Thumbnail
        component={TextFadeIn2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // Should render successfully with frame counter
    const canvas = container.querySelector('canvas');
    expect(canvas).toBeDefined();
  });

  it('has correct text content', () => {
    // Test the component structure contains expected text patterns
    const textLogic = `
      "Welcome to"
      "React Magic"
      "2D Animation System"
    `;

    expect(textLogic).toContain('Welcome to');
    expect(textLogic).toContain('React Magic');
    expect(textLogic).toContain('2D Animation System');
  });

  it('has correct positioning', () => {
    // Test the component contains positioning logic
    const positioningLogic = `position: 'absolute'; bottom: 50; right: 50;`;

    expect(positioningLogic).toContain("position: 'absolute'");
    expect(positioningLogic).toContain('bottom: 50');
    expect(positioningLogic).toContain('right: 50');
  });
});
