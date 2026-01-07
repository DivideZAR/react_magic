import * as THREE from 'three';

export interface CameraPathOptions {
  frame: number;
  durationInFrames: number;
  controlPoints: Array<[number, number, number]>;
  lookAtTarget: [number, number, number];
}

export const createCameraPath = (
  options: CameraPathOptions
): { position: [number, number, number]; lookAt: [number, number, number] } => {
  const { frame, durationInFrames, controlPoints, lookAtTarget } = options;

  const progress = Math.min(frame / durationInFrames, 1);

  const totalSegments = controlPoints.length - 1;
  const segmentProgress = progress * totalSegments;
  const currentSegment = Math.floor(segmentProgress);
  const segmentT = segmentProgress - currentSegment;

  if (currentSegment >= totalSegments) {
    return {
      position: controlPoints[controlPoints.length - 1],
      lookAt: lookAtTarget,
    };
  }

  const startPoint = controlPoints[currentSegment];
  const endPoint = controlPoints[currentSegment + 1];

  const position: [number, number, number] = [
    startPoint[0] + (endPoint[0] - startPoint[0]) * segmentT,
    startPoint[1] + (endPoint[1] - startPoint[1]) * segmentT,
    startPoint[2] + (endPoint[2] - startPoint[2]) * segmentT,
  ];

  return { position, lookAt: lookAtTarget };
};

export interface OrbitCameraOptions {
  frame: number;
  center: [number, number, number];
  radius: number;
  speed: number;
  height: number;
}

export const orbitCamera = (
  options: OrbitCameraOptions
): { position: [number, number, number]; lookAt: [number, number, number] } => {
  const { frame, center, radius, speed, height } = options;

  const angle = frame * speed;

  const position: [number, number, number] = [
    center[0] + Math.cos(angle) * radius,
    center[1] + height,
    center[2] + Math.sin(angle) * radius,
  ];

  return { position, lookAt: center };
};

export interface ZoomCameraOptions {
  frame: number;
  durationInFrames: number;
  startDistance: number;
  endDistance: number;
  target: [number, number, number];
}

export const zoomCamera = (
  options: ZoomCameraOptions
): { position: [number, number, number]; lookAt: [number, number, number] } => {
  const { frame, durationInFrames, startDistance, endDistance, target } = options;

  const progress = Math.min(frame / durationInFrames, 1);
  const currentDistance = startDistance + (endDistance - startDistance) * progress;

  const position: [number, number, number] = [
    target[0],
    target[1],
    target[2] + currentDistance,
  ];

  return { position, lookAt: target };
};
