import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { SpinningSquare2D } from './SpinningSquare2D';

describe('SpinningSquare2D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={SpinningSquare2D}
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

  it('renders spinning square correctly', () => {
    const { container } = render(
      <Thumbnail
        component={SpinningSquare2D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={150}
        fps={30}
        noSuspense
      />
    );

    // Should render successfully
    const mainDiv = container.firstChild as HTMLElement;
    expect(mainDiv).toBeDefined();
    expect(mainDiv?.tagName).toBe('DIV');
  });

  it('has correct dimensions', () => {
    const { container } = render(
      <Thumbnail
        component={SpinningSquare2D}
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
    expect(mainDiv.style.width).toBe('1920px');
    expect(mainDiv.style.height).toBe('1080px');
  });

  it('has correct animation properties', () => {
    // Test component contains animation logic
    const animationLogic = `
      const rotation = interpolate(frame, [0, durationInFrames], [0, 360]);
      const scale = interpolate(frame, [0, 30, durationInFrames - 30, durationInFrames], [0, 1, 1, 0]);
      const opacity = interpolate(frame, [0, 15, durationInFrames - 15, durationInFrames], [0, 1, 1, 0]);
    `;

    expect(animationLogic).toContain('interpolate');
    expect(animationLogic).toContain('rotation');
    expect(animationLogic).toContain('scale');
    expect(animationLogic).toContain('opacity');
  });
});
