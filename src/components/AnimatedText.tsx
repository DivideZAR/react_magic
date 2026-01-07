import React from 'react';
import { useCurrentFrame } from 'remotion';

interface AnimatedTextProps {
  text: string;
  inFrame?: number;
  outFrame?: number;
  duration?: number;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  opacity?: number;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  inFrame = 0,
  outFrame,
  duration = 30,
  fontSize = 48,
  color = 'white',
  fontFamily = 'sans-serif',
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  let currentOpacity = opacity;
  let scale = 1;

  if (frame < inFrame) {
    currentOpacity = 0;
    scale = 0.8;
  } else if (frame < inFrame + duration) {
    const progress = (frame - inFrame) / duration;
    currentOpacity = progress * opacity;
    scale = 0.8 + 0.2 * progress;
  }

  if (outFrame && frame > outFrame) {
    const progress = Math.min(1, (frame - outFrame) / duration);
    currentOpacity = opacity * (1 - progress);
    scale = 1 - 0.2 * progress;
  }

  return (
    <div
      style={{
        opacity: currentOpacity,
        transform: `scale(${scale})`,
        fontSize,
        color,
        fontFamily,
        textAlign: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {text}
    </div>
  );
};
