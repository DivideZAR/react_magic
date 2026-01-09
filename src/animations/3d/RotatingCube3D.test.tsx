import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { RotatingCube3D } from './RotatingCube3D';
import { FloatingSphere3D } from './FloatingSphere3D';

describe('3D Animations', () => {
  it('renders RotatingCube3D', () => {
    const { container } = render(
      <Thumbnail
        component={RotatingCube3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={120}
        fps={30}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });

  it('renders FloatingSphere3D', () => {
    const { container } = render(
      <Thumbnail
        component={FloatingSphere3D}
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
