import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { HelloWorld2D } from './HelloWorld2D';
import { SpinningSquare2D } from './SpinningSquare2D';

describe('2D Animations', () => {
  it('renders HelloWorld2D', () => {
    const { container } = render(
      <Thumbnail
        component={HelloWorld2D}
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

  it('renders SpinningSquare2D', () => {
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
});
