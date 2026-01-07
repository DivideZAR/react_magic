import { interpolate } from 'remotion';

export const fade = (frame: number, opacityIn: number, opacityOut: number): number => {
  return Math.min(opacityIn, Math.max(opacityOut, opacityOut));
};

export const fadeIn = (frame: number, startFrame: number, duration: number): number => {
  return Math.min(1, Math.max(0, (frame - startFrame) / duration));
};

export const fadeOut = (frame: number, startFrame: number, duration: number): number => {
  return Math.max(0, Math.min(1, 1 - (frame - startFrame) / duration));
};

export const scaleIn = (
  frame: number,
  startFrame: number,
  duration: number,
  maxScale: number
): number => {
  return Math.min(maxScale, Math.max(0, (frame - startFrame) / duration) * maxScale);
};

export const scaleOut = (
  frame: number,
  startFrame: number,
  duration: number,
  maxScale: number
): number => {
  return Math.max(0, Math.min(maxScale, maxScale * (1 - (frame - startFrame) / duration)));
};

export const slideIn = (
  frame: number,
  startFrame: number,
  duration: number,
  fromX: number
): number => {
  return interpolate(frame, [startFrame, startFrame + duration], [fromX, 0]);
};

export const slideOut = (
  frame: number,
  startFrame: number,
  duration: number,
  toX: number
): number => {
  return interpolate(frame, [startFrame, startFrame + duration], [0, toX]);
};

export const rotateIn = (
  frame: number,
  startFrame: number,
  duration: number,
  maxDegrees: number
): number => {
  return Math.min(maxDegrees, Math.max(0, (frame - startFrame) / duration) * maxDegrees);
};

export const easeInOut = (t: number): number => {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
};

export const easeOut = (t: number): number => {
  return 1 - Math.pow(1 - t, 3);
};

export const easeIn = (t: number): number => {
  return t * t;
};
