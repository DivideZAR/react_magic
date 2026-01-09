import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Thumbnail } from '@remotion/player';
import { MaterialAnimation3D } from './MaterialAnimation3D';

describe('MaterialAnimation3D', () => {
  it('renders without crashing', () => {
    const { container } = render(
      <Thumbnail
        component={MaterialAnimation3D}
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

  it('renders at different frames', () => {
    const { container } = render(
      <Thumbnail
        component={MaterialAnimation3D}
        frameToDisplay={75}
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
