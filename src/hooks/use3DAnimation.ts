import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import type { TransformAnimationOptions, MaterialAnimationOptions } from '../utils/3d';

export const use3DAnimation = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const animateTransform = (
    options: Omit<TransformAnimationOptions, 'frame' | 'durationInFrames' | 'fps'>
  ) => {
    const fullOptions: TransformAnimationOptions = {
      ...options,
      frame,
      durationInFrames,
      fps,
    };
    return fullOptions;
  };

  const animateMaterial = (
    options: Omit<MaterialAnimationOptions, 'frame' | 'durationInFrames'>
  ) => {
    const fullOptions: MaterialAnimationOptions = {
      ...options,
      frame,
      durationInFrames,
    };
    return fullOptions;
  };

  const interpolateValue = (input: [number, number], output: [number, number]) => {
    return interpolate(frame, input, output);
  };

  const springValue = (config: { damping: number; stiffness: number; mass: number }) => {
    return spring({
      frame: Math.min(frame, 30),
      fps,
      config,
    });
  };

  return {
    frame,
    fps,
    durationInFrames,
    animateTransform,
    animateMaterial,
    interpolateValue,
    springValue,
  };
};
