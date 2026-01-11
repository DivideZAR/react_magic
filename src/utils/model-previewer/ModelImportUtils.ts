import { ModelPreviewer, ModelInfo } from './ModelPreviewer';

export interface ModelImportOptions {
  modelPath: string;
  scale?: number;
  position?: { x: number; y: number; z: number };
  rotation?: { x: number; y: number; z: number };
  generatePreview?: boolean;
  previewPath?: string;
}

export interface ModelImportResult {
  success: boolean;
  modelInfo?: ModelInfo;
  previewPath?: string;
  remotionCode?: string;
  errors?: string[];
}

/**
 * Utility function to safely import and preview 3D models before using them in Remotion
 */
export async function importModelForRemotion(options: ModelImportOptions): Promise<ModelImportResult> {
  const previewer = new ModelPreviewer();
  const errors: string[] = [];
  
  try {
    // First, analyze the model to ensure it's valid
    const modelInfo = await previewer.analyzeModel(options.modelPath);
    
    if (!modelInfo.isValid) {
      return {
        success: false,
        errors: modelInfo.errors || ['Model is invalid']
      };
    }
    
    // Generate a preview if requested
    let previewPath: string | undefined;
    if (options.generatePreview) {
      const outputPreviewPath = options.previewPath || 
        `./previews/${modelInfo.name}_preview.png`;
      
      previewPath = await previewer.generateThumbnail(
        options.modelPath,
        outputPreviewPath
      );
    }
    
    // Generate Remotion-compatible code for the model
    const remotionCode = generateRemotionModelCode(modelInfo, options);
    
    return {
      success: true,
      modelInfo,
      previewPath,
      remotionCode
    };
  } catch (error) {
    errors.push(error.message);
    return {
      success: false,
      errors
    };
  } finally {
    previewer.dispose();
  }
}

/**
 * Generates Remotion-compatible code for a 3D model
 */
function generateRemotionModelCode(modelInfo: ModelInfo, options: ModelImportOptions): string {
  // This would generate actual Remotion code to load and display the model
  // For now, we'll return a template
  
  return `
// Generated Remotion code for ${modelInfo.name}
import React, { useRef, useEffect } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extend, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { ${modelInfo.name}Model } from './models/${modelInfo.name}'; // Your loaded model

// Example component using the imported model
export const ${modelInfo.name}Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  // Calculate animation values based on frame
  const rotationY = (frame / fps) * 0.5; // Rotate 0.5 radians per second
  
  return (
    <primitive
      object={${modelInfo.name}Model}
      scale={[${options.scale || 1}, ${options.scale || 1}, ${options.scale || 1}]}
      position={[${options.position?.x || 0}, ${options.position?.y || 0}, ${options.position?.z || 0}]}
      rotation={[${options.rotation?.x || 0}, rotationY, ${options.rotation?.z || 0}]}
    />
  );
};
  `.trim();
}

/**
 * Validates multiple models at once
 */
export async function validateModels(modelPaths: string[]): Promise<Array<{ path: string; valid: boolean; info?: ModelInfo; error?: string }>> {
  const previewer = new ModelPreviewer();
  const results = [];
  
  try {
    for (const modelPath of modelPaths) {
      try {
        const info = await previewer.analyzeModel(modelPath);
        results.push({
          path: modelPath,
          valid: info.isValid,
          info: info.isValid ? info : undefined,
          error: info.isValid ? undefined : (info.errors?.join(', ') || 'Unknown error')
        });
      } catch (error) {
        results.push({
          path: modelPath,
          valid: false,
          error: error.message
        });
      }
    }
  } finally {
    previewer.dispose();
  }
  
  return results;
}

/**
 * Gets a summary of multiple models
 */
export async function getModelsSummary(modelPaths: string[]): Promise<{
  total: number;
  valid: number;
  invalid: number;
  totalSize: number;
  models: ModelInfo[];
}> {
  const previewer = new ModelPreviewer();
  const models: ModelInfo[] = [];
  let totalSize = 0;
  
  try {
    for (const modelPath of modelPaths) {
      try {
        const info = await previewer.analyzeModel(modelPath);
        models.push(info);
        if (info.isValid) {
          totalSize += info.size;
        }
      } catch (error) {
        // Add invalid model info
        models.push({
          name: modelPath,
          path: modelPath,
          format: '',
          size: 0,
          isValid: false,
          errors: [error.message]
        });
      }
    }
  } finally {
    previewer.dispose();
  }
  
  const validModels = models.filter(m => m.isValid);
  
  return {
    total: models.length,
    valid: validModels.length,
    invalid: models.length - validModels.length,
    totalSize,
    models
  };
}