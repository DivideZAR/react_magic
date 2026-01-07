import { useCurrentFrame, useVideoConfig } from 'remotion';

export const useAnimation = (startFrame: number = 0) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const normalizedFrame = Math.max(0, frame - startFrame);
  const progress = normalizedFrame / (durationInFrames - startFrame);
  const isComplete = frame >= durationInFrames;

  return {
    frame,
    fps,
    durationInFrames,
    normalizedFrame,
    progress,
    isComplete,
  };
};

export const useLoopingAnimation = (loopDuration: number, startFrame: number = 0) => {
  const frame = useCurrentFrame();
  const normalizedFrame = Math.max(0, frame - startFrame);
  const loopFrame = normalizedFrame % loopDuration;
  const loopProgress = loopFrame / loopDuration;

  return {
    frame,
    loopFrame,
    loopProgress,
    normalizedFrame,
  };
};

export const useBounce = (duration: number, amplitude: number, startFrame: number = 0) => {
  const frame = useCurrentFrame();
  const normalizedFrame = Math.max(0, frame - startFrame);
  const progress = Math.min(normalizedFrame / duration, 1);
  const bounce = Math.sin(progress * Math.PI) * amplitude;

  return {
    frame,
    progress,
    bounce,
  };
};
