export { loadModel, createLightingSetup, createCamera } from './scene';
export type { ModelLoadOptions, LightingSetupOptions, CameraOptions } from './scene';

export { animateTransform, waveMotion, circularMotion, animateMaterial } from './animation';
export type {
  TransformAnimationOptions,
  TransformResult,
  WaveMotionOptions,
  CircularMotionOptions,
  MaterialAnimationOptions,
} from './animation';

export { createParticleSystem, updateParticles, createSphereParticles } from './particles';
export type { ParticleSystemOptions, SphereParticleOptions } from './particles';

export { createCameraPath, orbitCamera, zoomCamera } from './camera';
export type { CameraPathOptions, OrbitCameraOptions, ZoomCameraOptions } from './camera';
