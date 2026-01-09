import * as THREE from 'three';

// Mock GLTFLoader for test environment
let GLTFLoader: any;

try {
  GLTFLoader = require('three/examples/jsm/loaders/GLTFLoader').GLTFLoader;
} catch (error) {
  // Mock GLTFLoader for test environment
  GLTFLoader = class MockGLTFLoader {
    load() {
      // Mock implementation for tests
    }
  };
}

export interface ModelLoadOptions {
  path: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

export const loadModel = async (options: ModelLoadOptions): Promise<THREE.Group> => {
  const { path, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 } = options;

  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(
      path,
      (gltf: any) => {
        const model = gltf.scene;
        model.position.set(...position);
        model.rotation.set(...rotation);
        model.scale.set(scale, scale, scale);
        resolve(model);
      },
      undefined,
      (error: any) => {
        reject(new Error(`Failed to load 3D model from ${path}: ${error.message}`));
      }
    );
  });
};

export interface LightingSetupOptions {
  ambientIntensity?: number;
  directionalIntensity?: number;
  pointLights?: Array<{
    position: [number, number, number];
    intensity: number;
    color?: string;
  }>;
}

export const createLightingSetup = (options: LightingSetupOptions = {}): THREE.Light[] => {
  const {
    ambientIntensity = 0.5,
    directionalIntensity = 1,
    pointLights = [
      { position: [10, 10, 10], intensity: 1 },
      { position: [-10, -10, -10], intensity: 0.5, color: '#e94560' },
    ],
  } = options;

  const lights: THREE.Light[] = [];

  const ambientLight = new THREE.AmbientLight(0xffffff, ambientIntensity);
  lights.push(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, directionalIntensity);
  directionalLight.position.set(5, 10, 7);
  lights.push(directionalLight);

  pointLights.forEach((lightConfig) => {
    const pointLight = new THREE.PointLight(lightConfig.color || 0xffffff, lightConfig.intensity);
    pointLight.position.set(...lightConfig.position);
    lights.push(pointLight);
  });

  return lights;
};

export interface CameraOptions {
  fov?: number;
  near?: number;
  far?: number;
  position?: [number, number, number];
  lookAt?: [number, number, number];
}

export const createCamera = (options: CameraOptions = {}): THREE.PerspectiveCamera => {
  const { fov = 75, near = 0.1, far = 1000, position = [0, 0, 10], lookAt = [0, 0, 0] } = options;

  const camera = new THREE.PerspectiveCamera(fov, 16 / 9, near, far);
  camera.position.set(...position);
  camera.lookAt(...lookAt);

  return camera;
};
