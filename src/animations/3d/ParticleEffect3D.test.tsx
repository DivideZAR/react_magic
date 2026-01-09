import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { ParticleEffect3D } from './ParticleEffect3D';

describe('ParticleEffect3D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={ParticleEffect3D}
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

  it('renders at different frames', () => {
    const { container } = render(
      <Thumbnail
        component={ParticleEffect3D}
        frameToDisplay={60}
        compositionWidth={1920}
        compositionHeight={1080}
        durationInFrames={120}
        fps={30}
        noSuspense
      />
    );
    expect(container.firstChild).toBeDefined();
  });
});
