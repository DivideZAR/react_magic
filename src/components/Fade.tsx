import React from 'react';
import { useCurrentFrame } from 'remotion';

interface FadeProps {
  children: React.ReactNode;
  in?: boolean;
  out?: boolean;
  inFrame?: number;
  outFrame?: number;
  duration?: number;
}

export const Fade: React.FC<FadeProps> = ({
  children,
  in: fadeIn = true,
  out: fadeOut = false,
  inFrame = 0,
  outFrame,
  duration = 30,
}) => {
  const frame = useCurrentFrame();
  let opacity = 1;

  if (fadeIn && frame < inFrame + duration) {
    opacity = Math.min(1, Math.max(0, (frame - inFrame) / duration));
  }

  if (fadeOut && outFrame && frame > outFrame) {
    opacity = Math.max(0, 1 - (frame - outFrame) / duration);
  }

  return <div style={{ opacity, display: 'contents' }}>{children}</div>;
};
