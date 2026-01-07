import * as THREE from 'three';

export interface TransformAnimationOptions {
  frame: number;
  durationInFrames: number;
  fps: number;
  startPosition: [number, number, number];
  endPosition: [number, number, number];
  startRotation: [number, number, number];
  endRotation: [number, number, number];
  startScale: number;
  endScale: number;
}

export interface TransformResult {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}

export const animateTransform = (
  options: TransformAnimationOptions
): TransformResult => {
  const {
    frame,
    durationInFrames,
    startPosition,
    endPosition,
    startRotation,
    endRotation,
    startScale,
    endScale,
  } = options;

  const progress = Math.min(frame / durationInFrames, 1);

  const position: [number, number, number] = [
    startPosition[0] + (endPosition[0] - startPosition[0]) * progress,
    startPosition[1] + (endPosition[1] - startPosition[1]) * progress,
    startPosition[2] + (endPosition[2] - startPosition[2]) * progress,
  ];

  const rotation: [number, number, number] = [
    startRotation[0] + (endRotation[0] - startRotation[0]) * progress,
    startRotation[1] + (endRotation[1] - startRotation[1]) * progress,
    startRotation[2] + (endRotation[2] - startRotation[2]) * progress,
  ];

  const scale = startScale + (endScale - startScale) * progress;

  return { position, rotation, scale };
};

export interface WaveMotionOptions {
  frame: number;
  amplitude: number;
  frequency: number;
  offset: number;
}

export const waveMotion = (options: WaveMotionOptions): number => {
  const { frame, amplitude, frequency, offset } = options;
  return Math.sin(frame * frequency + offset) * amplitude;
};

export interface CircularMotionOptions {
  frame: number;
  radius: number;
  speed: number;
  center: [number, number, number];
  axis: 'x' | 'y' | 'z';
}

export const circularMotion = (
  options: CircularMotionOptions
): [number, number, number] => {
  const { frame, radius, speed, center, axis } = options;
  const angle = frame * speed;

  const result: [number, number, number] = [...center];

  if (axis === 'x') {
    result[1] = center[1] + Math.cos(angle) * radius;
    result[2] = center[2] + Math.sin(angle) * radius;
  } else if (axis === 'y') {
    result[0] = center[0] + Math.cos(angle) * radius;
    result[2] = center[2] + Math.sin(angle) * radius;
  } else {
    result[0] = center[0] + Math.cos(angle) * radius;
    result[1] = center[1] + Math.sin(angle) * radius;
  }

  return result;
};

export interface MaterialAnimationOptions {
  frame: number;
  durationInFrames: number;
  startColor: string;
  endColor: string;
  startRoughness: number;
  endRoughness: number;
  startMetalness: number;
  endMetalness: number;
}

export const animateMaterial = (
  options: MaterialAnimationOptions
): {
  color: string;
  roughness: number;
  metalness: number;
} => {
  const {
    frame,
    durationInFrames,
    startColor,
    endColor,
    startRoughness,
    endRoughness,
    startMetalness,
    endMetalness,
  } = options;

  const progress = Math.min(frame / durationInFrames, 1);

  const startColorObj = new THREE.Color(startColor);
  const endColorObj = new THREE.Color(endColor);
  const currentColor = startColorObj.clone().lerp(endColorObj, progress);

  const roughness = startRoughness + (endRoughness - startRoughness) * progress;
  const metalness = startMetalness + (endMetalness - startMetalness) * progress;

  return {
    color: currentColor.getStyle(),
    roughness,
    metalness,
  };
};
