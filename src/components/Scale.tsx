import React from 'react';
import { useCurrentFrame } from 'remotion';

interface ScaleProps {
  children: React.ReactNode;
  in?: boolean;
  out?: boolean;
  inFrame?: number;
  outFrame?: number;
  duration?: number;
  fromScale?: number;
  toScale?: number;
}

export const Scale: React.FC<ScaleProps> = ({
  children,
  in: scaleIn = true,
  out: scaleOut = false,
  inFrame = 0,
  outFrame,
  duration = 30,
  fromScale = 0,
  toScale = 1,
}) => {
  const frame = useCurrentFrame();
  let scale = 1;

  if (scaleIn && frame < inFrame + duration) {
    const progress = Math.min(1, Math.max(0, (frame - inFrame) / duration));
    scale = fromScale + (toScale - fromScale) * progress;
  }

  if (scaleOut && outFrame && frame > outFrame) {
    const progress = Math.min(1, Math.max(0, (frame - outFrame) / duration));
    scale = toScale + (fromScale - toScale) * progress;
  }

  return <div style={{ transform: `scale(${scale})`, display: 'contents' }}>{children}</div>;
};
