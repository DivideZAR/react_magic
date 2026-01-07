import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';
import { useAnimation } from '../../hooks/useAnimation';

export const SpinningSquare2D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const { normalizedFrame, progress } = useAnimation(0);

  const rotation = interpolate(frame, [0, durationInFrames], [0, 360]);
  const scale = interpolate(frame, [0, 30, durationInFrames - 30, durationInFrames], [0, 1, 1, 0]);
  const opacity = interpolate(
    frame,
    [0, 15, durationInFrames - 15, durationInFrames],
    [0, 1, 1, 0]
  );

  const hue = Math.floor(interpolate(frame, [0, durationInFrames], [0, 360]));
  const squareSize = 300;

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: '#0f3460',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: squareSize,
          height: squareSize,
          backgroundColor: `hsl(${hue}, 70%, 50%)`,
          borderRadius: '20px',
          transform: `rotate(${rotation}deg) scale(${scale})`,
          opacity,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 60px rgba(255, 255, 255, 0.3)',
        }}
      >
        <p
          style={{
            fontSize: 24,
            color: 'white',
            margin: 0,
            fontFamily: 'sans-serif',
            transform: `rotate(${-rotation}deg)`,
          }}
        >
          Frame: {frame}
        </p>
      </div>
    </div>
  );
};
