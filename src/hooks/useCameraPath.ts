import { useCurrentFrame, useVideoConfig } from 'remotion';
import { createCameraPath, orbitCamera, zoomCamera } from '../utils/3d';
import type { CameraPathOptions, OrbitCameraOptions, ZoomCameraOptions } from '../utils/3d';

export const useCameraPath = (
  type: 'path' | 'orbit' | 'zoom',
  options: Partial<CameraPathOptions | OrbitCameraOptions | ZoomCameraOptions>
) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const getCameraPosition = () => {
    switch (type) {
      case 'path':
        return createCameraPath({
          frame,
          durationInFrames,
          controlPoints: (options as CameraPathOptions).controlPoints,
          lookAtTarget: (options as CameraPathOptions).lookAtTarget,
        });

      case 'orbit':
        return orbitCamera({
          frame,
          center: (options as OrbitCameraOptions).center || [0, 0, 0],
          radius: (options as OrbitCameraOptions).radius || 10,
          speed: (options as OrbitCameraOptions).speed || 0.02,
          height: (options as OrbitCameraOptions).height || 2,
        });

      case 'zoom':
        return zoomCamera({
          frame,
          durationInFrames,
          startDistance: (options as ZoomCameraOptions).startDistance || 10,
          endDistance: (options as ZoomCameraOptions).endDistance || 2,
          target: (options as ZoomCameraOptions).target || [0, 0, 0],
        });

      default:
        return {
          position: [0, 0, 10] as [number, number, number],
          lookAt: [0, 0, 0] as [number, number, number],
        };
    }
  };

  return {
    frame,
    durationInFrames,
    getCameraPosition,
  };
};
