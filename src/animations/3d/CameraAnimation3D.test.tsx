import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { CameraAnimation3D } from './CameraAnimation3D';

describe('CameraAnimation3D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={CameraAnimation3D}
        frameToDisplay={0}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={180}
        fps={30}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });

  it('renders at different frames', () => {
    const { container } = render(
      <Thumbnail
        component={CameraAnimation3D}
        frameToDisplay={90}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={180}
        fps={30}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });
});
