import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ScrubberProvider, OptimizedScrubber } from './index';

const DemoAnimation: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();

  // Simple animation: a box moving across the screen
  const xTranslation = (frame / durationInFrames) * (width - 100);
  const opacity = Math.min(1, frame / (fps * 0.5)); // Fade in over half a second
  const rotation = (frame / durationInFrames) * 360; // Full rotation over duration

  return (
    <AbsoluteFill
      style={{ backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}
    >
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {/* Animated element */}
        <div
          style={{
            position: 'absolute',
            left: xTranslation,
            top: '50%',
            width: '100px',
            height: '100px',
            backgroundColor: 'blue',
            opacity: opacity,
            borderRadius: '10px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            fontSize: '24px',
            transform: `rotate(${rotation}deg)`,
          }}
        >
          {Math.round(frame / fps)}s
        </div>

        {/* Scrubber controls */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            right: '20px',
            height: '150px',
          }}
        >
          <OptimizedScrubber thumbnailInterval={2} thumbnailWidth={60} thumbnailHeight={34} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Wrapper component that sets up the scrubber context
export const ScrubberDemoComposition: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();

  return (
    <ScrubberProvider durationInFrames={durationInFrames} fps={fps}>
      <DemoAnimation />
    </ScrubberProvider>
  );
};

export default ScrubberDemoComposition;
