import React from 'react';
import { useCurrentFrame } from 'remotion';

interface SlideProps {
  children: React.ReactNode;
  in?: boolean;
  out?: boolean;
  inFrame?: number;
  outFrame?: number;
  duration?: number;
  fromX?: number;
  fromY?: number;
  toX?: number;
  toY?: number;
}

export const Slide: React.FC<SlideProps> = ({
  children,
  in: slideIn = true,
  out: slideOut = false,
  inFrame = 0,
  outFrame,
  duration = 30,
  fromX = 100,
  fromY = 0,
  toX = -100,
  toY = 0,
}) => {
  const frame = useCurrentFrame();
  let x = 0;
  let y = 0;

  if (slideIn && frame < inFrame + duration) {
    const progress = Math.min(1, Math.max(0, (frame - inFrame) / duration));
    x = fromX * (1 - progress);
    y = fromY * (1 - progress);
  }

  if (slideOut && outFrame && frame > outFrame) {
    const progress = Math.min(1, Math.max(0, (frame - outFrame) / duration));
    x = toX * progress;
    y = toY * progress;
  }

  return (
    <div style={{ transform: `translate(${x}px, ${y}px)`, display: 'contents' }}>{children}</div>
  );
};
