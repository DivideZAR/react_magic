import * as fs from 'fs/promises';
import * as path from 'path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

export interface ModelInfo {
  name: string;
  path: string;
  format: string;
  size: number;
  vertices?: number;
  faces?: number;
  textures?: number;
  materials?: number;
  boundingBox?: {
    min: { x: number; y: number; z: number };
    max: { x: number; y: number; z: number };
    center: { x: number; y: number; z: number };
    size: { x: number; y: number; z: number };
  };
  isValid: boolean;
  errors?: string[];
}

export interface ModelPreviewOptions {
  inputPath: string;
  outputPath?: string;
  width?: number;
  height?: number;
  cameraPosition?: { x: number; y: number; z: number };
  target?: { x: number; y: number; z: number };
  backgroundColor?: string;
  generateThumbnail?: boolean;
  validateOnly?: boolean;
}

export class ModelPreviewer {
  private loader: GLTFLoader | OBJLoader | FBXLoader;
  private dracoLoader?: DRACOLoader;

  constructor() {
    // Initialize loaders
    this.loader = new GLTFLoader();
    
    // Setup Draco loader for compressed models
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    this.loader.setDRACOLoader(this.dracoLoader);
  }

  /**
   * Analyzes a 3D model file and extracts metadata
   */
  async analyzeModel(modelPath: string): Promise<ModelInfo> {
    const stats = await fs.stat(modelPath);
    const ext = path.extname(modelPath).toLowerCase();
    const name = path.basename(modelPath, ext);
    
    const modelInfo: ModelInfo = {
      name,
      path: modelPath,
      format: ext,
      size: stats.size,
      isValid: true,
      errors: []
    };

    try {
      // Load the model based on its format
      let scene: THREE.Group | THREE.Object3D;
      
      if (ext === '.gltf' || ext === '.glb') {
        const gltfLoader = new GLTFLoader();
        if (this.dracoLoader) {
          gltfLoader.setDRACOLoader(this.dracoLoader);
        }
        const gltf = await new Promise<any>((resolve, reject) => {
          gltfLoader.load(modelPath, resolve, undefined, reject);
        });
        scene = gltf.scene;
      } else if (ext === '.obj') {
        const objLoader = new OBJLoader();
        scene = await new Promise<THREE.Group>((resolve, reject) => {
          objLoader.load(modelPath, resolve, undefined, reject);
        });
      } else if (ext === '.fbx') {
        const fbxLoader = new FBXLoader();
        scene = await new Promise<THREE.Group>((resolve, reject) => {
          fbxLoader.load(modelPath, resolve, undefined, reject);
        });
      } else {
        throw new Error(`Unsupported model format: ${ext}`);
      }

      // Calculate model statistics
      const bbox = new THREE.Box3().setFromObject(scene);
      const center = new THREE.Vector3();
      bbox.getCenter(center);
      const size = new THREE.Vector3();
      bbox.getSize(size);
      
      modelInfo.vertices = this.countVertices(scene);
      modelInfo.faces = this.countFaces(scene);
      modelInfo.materials = this.countMaterials(scene);
      modelInfo.textures = this.countTextures(scene);
      
      modelInfo.boundingBox = {
        min: { x: bbox.min.x, y: bbox.min.y, z: bbox.min.z },
        max: { x: bbox.max.x, y: bbox.max.y, z: bbox.max.z },
        center: { x: center.x, y: center.y, z: center.z },
        size: { x: size.x, y: size.y, z: size.z }
      };
    } catch (error) {
      modelInfo.isValid = false;
      modelInfo.errors = [error.message];
    }

    return modelInfo;
  }

  /**
   * Counts the number of vertices in a scene
   */
  private countVertices(object: THREE.Object3D): number {
    let count = 0;
    
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const geometry = child.geometry;
        if (geometry instanceof THREE.BufferGeometry) {
          const positionAttr = geometry.getAttribute('position');
          if (positionAttr) {
            count += positionAttr.count;
          }
        }
      }
    });
    
    return count;
  }

  /**
   * Counts the number of faces in a scene
   */
  private countFaces(object: THREE.Object3D): number {
    let count = 0;
    
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const geometry = child.geometry;
        if (geometry instanceof THREE.BufferGeometry) {
          const index = geometry.getIndex();
          if (index) {
            count += index.count / 3; // Each face has 3 indices
          } else {
            const positionAttr = geometry.getAttribute('position');
            if (positionAttr) {
              count += positionAttr.count / 3; // Assuming triangles
            }
          }
        }
      }
    });
    
    return count;
  }

  /**
   * Counts the number of unique materials in a scene
   */
  private countMaterials(object: THREE.Object3D): number {
    const materials = new Set<string>();
    
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const material = child.material;
        if (Array.isArray(material)) {
          material.forEach(mat => materials.add(mat.uuid));
        } else if (material) {
          materials.add(material.uuid);
        }
      }
    });
    
    return materials.size;
  }

  /**
   * Counts the number of unique textures in a scene
   */
  private countTextures(object: THREE.Object3D): number {
    const textures = new Set<string>();
    
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const material = child.material;
        
        if (Array.isArray(material)) {
          material.forEach(mat => this.extractTextures(mat, textures));
        } else if (material) {
          this.extractTextures(material, textures);
        }
      }
    });
    
    return textures.size;
  }

  /**
   * Extracts textures from a material
   */
  private extractTextures(material: THREE.Material, textures: Set<string>): void {
    // Check for common texture properties
    const materialAny = material as any;
    const textureProps = [
      'map', 'normalMap', 'roughnessMap', 'metalnessMap', 
      'aoMap', 'emissiveMap', 'bumpMap', 'displacementMap',
      'alphaMap', 'lightMap', 'gradientMap'
    ];
    
    textureProps.forEach(prop => {
      if (materialAny[prop] && materialAny[prop].uuid) {
        textures.add(materialAny[prop].uuid);
      }
    });
  }

  /**
   * Generates a thumbnail of the 3D model
   */
  async generateThumbnail(
    modelPath: string,
    outputPath: string,
    options?: Partial<ModelPreviewOptions>
  ): Promise<string> {
    // In a real implementation, this would create a WebGL context and render the model
    // For now, we'll return a placeholder SVG
    const thumbnailSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${options?.width || 400}" height="${options?.height || 300}">
      <rect width="100%" height="100%" fill="#f0f0f0"/>
      <text x="50%" y="50%" font-family="Arial" font-size="16" text-anchor="middle" dominant-baseline="middle">
        Preview of ${path.basename(modelPath)}
      </text>
      <circle cx="${options?.width || 400 / 2}" cy="${options?.height || 300 / 2}" r="50" fill="#3498db" opacity="0.5"/>
    </svg>`;
    
    await fs.writeFile(outputPath, thumbnailSvg);
    return outputPath;
  }

  /**
   * Validates a model file without generating a preview
   */
  async validateModel(modelPath: string): Promise<boolean> {
    try {
      const info = await this.analyzeModel(modelPath);
      return info.isValid;
    } catch (error) {
      return false;
    }
  }

  /**
   * Gets a list of supported model formats
   */
  getSupportedFormats(): string[] {
    return ['.gltf', '.glb', '.obj', '.fbx', '.dae', '.3ds', '.ply'];
  }

  /**
   * Disposes of resources to prevent memory leaks
   */
  dispose(): void {
    if (this.dracoLoader) {
      this.dracoLoader.dispose();
    }
  }
}