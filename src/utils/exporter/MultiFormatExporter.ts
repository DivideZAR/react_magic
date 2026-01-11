import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/addons/exporters/OBJExporter.js';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export type ExportFormat = 'gltf' | 'glb' | 'obj';

export interface ExportOptions {
  format: ExportFormat;
  frame?: number; // Specific frame to export; if not provided, uses current frame
  includeAnimations?: boolean;
  binary?: boolean; // For GLTF, whether to export as GLB
  onlyVisible?: boolean; // Only export visible objects
  truncateDrawRange?: boolean;
  embedImages?: boolean; // For GLTF, whether to embed images as base64
  forceIndices?: boolean;
  forcePowerOfTwoTextures?: boolean;
}

export interface ExportResult {
  success: boolean;
  data?: ArrayBuffer | string;
  format: ExportFormat;
  frame: number;
  fileSize?: number;
  errors?: string[];
}

export interface SceneCaptureOptions {
  scene: THREE.Scene;
  camera: THREE.Camera;
  frame: number;
  options: ExportOptions;
}

/**
 * Utility class for exporting 3D scenes to various formats at specific frames
 */
export class MultiFormatExporter {
  private gltfExporter: GLTFExporter;
  private objExporter: OBJExporter;

  constructor() {
    this.gltfExporter = new GLTFExporter();
    this.objExporter = new OBJExporter();
  }

  /**
   * Exports a Three.js scene to the specified format at a specific frame
   */
  async exportScene(options: SceneCaptureOptions): Promise<ExportResult> {
    try {
      const { scene, camera, frame, options: exportOptions } = options;
      const format = exportOptions.format;

      // Prepare the scene for export based on options
      const sceneToExport = this.prepareSceneForExport(scene, exportOptions);

      let result: ExportResult = {
        success: false,
        format,
        frame,
      };

      switch (format) {
        case 'gltf':
        case 'glb':
          result = await this.exportToGLTF(sceneToExport, exportOptions);
          break;

        case 'obj':
          result = this.exportToOBJ(sceneToExport, { ...exportOptions, frame: options.frame });
          break;

        default:
          throw new Error(`Unsupported export format: ${format}`);
      }

      return result;
    } catch (error) {
      return {
        success: false,
        format: options.options.format,
        frame: options.frame,
        errors: [error.message],
      };
    }
  }

  /**
   * Prepares the scene for export based on options
   */
  private prepareSceneForExport(scene: THREE.Scene, options: ExportOptions): THREE.Scene {
    // Create a clone of the scene to avoid modifying the original
    console.log('Debugging prepareSceneForExport:');
    try {
      // @ts-ignore
      console.log('Scene constructor:', scene.constructor.name);
      console.log('Scene has clone?', typeof scene.clone);
    } catch (e) {}

    const clonedScene = scene.clone();

    try {
      console.log('clonedScene type:', typeof clonedScene);
      // @ts-ignore
      console.log('clonedScene keys:', Object.keys(clonedScene));
      // @ts-ignore
      console.log('clonedScene.traverse type:', typeof clonedScene.traverse);
    } catch (e) {}

    // Apply visibility options
    if (options.onlyVisible) {
      clonedScene.traverse((child) => {
        if (child instanceof THREE.Object3D) {
          // Keep original visibility when cloning
        }
      });
    }

    return clonedScene;
  }

  /**
   * Exports the scene to GLTF/GLB format
   */
  private async exportToGLTF(scene: THREE.Scene, options: ExportOptions): Promise<ExportResult> {
    return new Promise((resolve, reject) => {
      const gltfOptions = {
        binary: options.format === 'glb' || options.binary,
        includeAnimations: options.includeAnimations || false,
        truncateDrawRange: options.truncateDrawRange || false,
        embedImages: options.embedImages !== false, // Default to true
        forceIndices: options.forceIndices || false,
        forcePowerOfTwoTextures: options.forcePowerOfTwoTextures || false,
      };

      this.gltfExporter.parse(
        scene,
        (result) => {
          if (result instanceof ArrayBuffer) {
            resolve({
              success: true,
              data: result,
              format: options.format,
              frame: options.frame || 0,
              fileSize: result.byteLength,
            });
          } else if (typeof result === 'object' && result !== null) {
            // GLTF structure as object
            resolve({
              success: true,
              data: JSON.stringify(result),
              format: options.format,
              frame: options.frame || 0,
            });
          } else {
            reject(new Error('Unexpected GLTF export result type'));
          }
        },
        (error) => {
          reject(new Error(`GLTF Export failed: ${error}`));
        },
        gltfOptions
      );
    });
  }

  /**
   * Exports the scene to OBJ format
   */
  private exportToOBJ(scene: THREE.Scene, options: ExportOptions): ExportResult {
    try {
      console.log('Starting exportToOBJ', { options, sceneDefined: !!scene });
      const result = this.objExporter.parse(scene);
      console.log('OBJ parse result type:', typeof result);

      return {
        success: true,
        data: result,
        format: 'obj',
        frame: options.frame || 0,
        fileSize:
          typeof result === 'string'
            ? result.length
            : typeof Blob !== 'undefined'
              ? new Blob([JSON.stringify(result)]).size
              : 0,
      };
    } catch (error) {
      console.error('OBJ Export Error:', error);
      return {
        success: false,
        format: 'obj',
        frame: options.frame || 0,
        errors: [`OBJ Export failed: ${error.message}`],
      };
    }
  }

  /**
   * Captures and exports the current frame of a Remotion animation
   */
  static async captureCurrentFrame(options: Omit<ExportOptions, 'frame'>): Promise<ExportResult> {
    // Note: This is a simplified version
    // In a real implementation, we would need to access the current Three.js scene
    // which is typically inside a Canvas component from react-three-fiber

    // For now, we'll return an error indicating this needs to be called
    // from within a 3D context
    return {
      success: false,
      format: options.format,
      frame: 0,
      errors: [
        'captureCurrentFrame must be called from within a 3D rendering context',
        'Use captureFrameFromScene() with a reference to your Three.js scene',
      ],
    };
  }

  /**
   * Captures a specific frame from a Three.js scene
   */
  static async captureFrameFromScene(
    scene: THREE.Scene,
    camera: THREE.Camera,
    frame: number,
    options: Omit<ExportOptions, 'frame'>
  ): Promise<ExportResult> {
    const exporter = new MultiFormatExporter();

    return exporter.exportScene({
      scene,
      camera,
      frame,
      options: {
        ...options,
        frame,
      },
    });
  }

  /**
   * Batch exports multiple frames
   */
  static async batchExport(
    sceneProvider: (frame: number) => Promise<{ scene: THREE.Scene; camera: THREE.Camera }>,
    startFrame: number,
    endFrame: number,
    options: Omit<ExportOptions, 'frame'>
  ): Promise<ExportResult[]> {
    const results: ExportResult[] = [];

    for (let frame = startFrame; frame <= endFrame; frame++) {
      try {
        const { scene, camera } = await sceneProvider(frame);
        const result = await MultiFormatExporter.captureFrameFromScene(
          scene,
          camera,
          frame,
          options
        );
        results.push(result);
      } catch (error) {
        results.push({
          success: false,
          format: options.format,
          frame,
          errors: [error.message],
        });
      }
    }

    return results;
  }

  /**
   * Gets the file extension for a given format
   */
  static getFileExtension(format: ExportFormat): string {
    switch (format) {
      case 'gltf':
        return '.gltf';
      case 'glb':
        return '.glb';
      case 'obj':
        return '.obj';
      default:
        return '';
    }
  }

  /**
   * Disposes of resources to prevent memory leaks
   */
  dispose(): void {
    // Currently no resources to dispose, but keeping the method for consistency
  }
}
