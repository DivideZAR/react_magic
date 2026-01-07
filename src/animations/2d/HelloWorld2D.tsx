import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { useAnimation } from '../../hooks/useAnimation';

export const HelloWorld2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const { normalizedFrame } = useAnimation(0);

  const opacity = interpolate(frame, [0, 30], [0, 1]);
  const scale = spring({
    frame: normalizedFrame,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.5 },
  });

  const rotation = interpolate(frame, [0, durationInFrames], [0, 360]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: '#1a1a2e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '40px',
      }}
    >
      <h1
        style={{
          fontSize: 120,
          color: '#fff',
          opacity,
          transform: `scale(${scale}) rotate(${rotation}deg)`,
          textAlign: 'center',
          margin: 0,
          fontFamily: 'sans-serif',
        }}
      >
        Hello World!
      </h1>
      <p
        style={{
          fontSize: 48,
          color: '#16213e',
          opacity: Math.max(0, 1 - frame / durationInFrames),
          fontFamily: 'sans-serif',
        }}
      >
        React Magic 2D Animation
      </p>
    </div>
  );
};
