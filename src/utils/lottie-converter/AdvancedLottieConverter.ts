import { LottieToRemotionConverter, LottieAnimationData, RemotionAnimation } from './LottieToRemotionConverter';

export interface LottieConversionResult {
  success: boolean;
  remotionCode?: string;
  animations?: RemotionAnimation[];
  errors?: string[];
  warnings?: string[];
}

export interface AdvancedLottieConversionOptions {
  fps?: number;
  width?: number;
  height?: number;
  includeMetadata?: boolean;
  optimizeAnimations?: boolean;
  preserveOriginalTiming?: boolean;
  generateComments?: boolean;
}

/**
 * Advanced utility for converting Lottie animations to Remotion
 */
export class AdvancedLottieConverter {
  /**
   * Converts a Lottie JSON with advanced options
   */
  static async convert(
    lottieJson: LottieAnimationData,
    options: AdvancedLottieConversionOptions = {}
  ): Promise<LottieConversionResult> {
    try {
      const result: LottieConversionResult = { success: true };
      
      // Apply default options
      const opts = {
        fps: 30,
        width: 1920,
        height: 1080,
        includeMetadata: false,
        optimizeAnimations: true,
        preserveOriginalTiming: true,
        generateComments: true,
        ...options
      };
      
      // Convert using the base converter
      const animations = LottieToRemotionConverter.convert(lottieJson, opts);
      
      // Optimize animations if requested
      if (opts.optimizeAnimations) {
        const optimizedAnimations = this.optimizeAnimations(animations);
        result.animations = optimizedAnimations;
      } else {
        result.animations = animations;
      }
      
      // Generate Remotion code
      result.remotionCode = this.generateAdvancedRemotionCode(
        result.animations,
        lottieJson,
        opts
      );
      
      return result;
    } catch (error) {
      return {
        success: false,
        errors: [error.message]
      };
    }
  }

  /**
   * Optimizes animations by reducing keyframe density and simplifying properties
   */
  private static optimizeAnimations(animations: RemotionAnimation[]): RemotionAnimation[] {
    return animations.map(anim => {
      // For each animation, reduce keyframe density by sampling every N frames
      // This is a simplified optimization - in practice, you'd use more sophisticated algorithms
      const reducedKeyframes = [];
      const samplingRate = 2; // Only keep every 2nd keyframe (can be adjusted)
      
      for (let i = 0; i < anim.keyframes.length; i += samplingRate) {
        reducedKeyframes.push(anim.keyframes[i]);
      }
      
      // If the last keyframe is not included, add it
      if (anim.keyframes.length % samplingRate !== 0) {
        reducedKeyframes.push(anim.keyframes[anim.keyframes.length - 1]);
      }
      
      return {
        ...anim,
        keyframes: reducedKeyframes
      };
    });
  }

  /**
   * Generates advanced Remotion code with optimizations and comments
   */
  private static generateAdvancedRemotionCode(
    animations: RemotionAnimation[],
    originalLottie: LottieAnimationData,
    options: AdvancedLottieConversionOptions
  ): string {
    let code = `import React from 'react';\n`;
    code += `import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';\n`;
    
    // Add comments if requested
    if (options.generateComments) {
      code += `\n/*\n`;
      code += ` * Generated from Lottie animation\n`;
      code += ` * Original dimensions: ${originalLottie.w}x${originalLottie.h}\n`;
      code += ` * Frame rate: ${originalLottie.fr}\n`;
      code += ` * Duration: ${(originalLottie.op - originalLottie.ip) / originalLottie.fr} seconds\n`;
      code += ` * Layers: ${originalLottie.layers.length}\n`;
      code += ` */\n\n`;
    }
    
    code += `export const LottieAnimation: React.FC = () => {\n`;
    code += `  const frame = useCurrentFrame();\n`;
    code += `  const { fps, width, height } = useVideoConfig();\n\n`;
    
    // Generate optimized interpolation functions for each animation
    for (let i = 0; i < animations.length; i++) {
      const anim = animations[i];
      code += `  // Layer ${i} - ${anim.component}\n`;
      code += `  const layer${i}Props = (() => {\n`;
      code += `    // Keyframes for layer ${i}: ${anim.keyframes.length} total\n`;
      
      // Create interpolation functions for each property
      if (anim.keyframes.length > 0) {
        const firstFrame = anim.keyframes[0];
        const lastFrame = anim.keyframes[anim.keyframes.length - 1];
        
        // Get all unique properties across keyframes
        const allProperties = new Set<string>();
        anim.keyframes.forEach(kf => {
          Object.keys(kf.properties).forEach(prop => allProperties.add(prop));
        });
        
        code += `    const props = {};\n`;
        
        allProperties.forEach(prop => {
          // Find all keyframes that have this property
          const propKeyframes = anim.keyframes.filter(kf => prop in kf.properties);
          
          if (propKeyframes.length > 0) {
            // Create interpolation for this property
            code += `    props.${prop} = interpolate(\n`;
            code += `      frame,\n`;
            code += `      [${propKeyframes.map(kf => kf.frame).join(', ')}],\n`;
            code += `      [${propKeyframes.map(kf => kf.properties[prop]).join(', ')}],\n`;
            code += `      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }\n`;
            code += `    );\n`;
          }
        });
        
        code += `    return props;\n`;
      } else {
        code += `    return {};\n`;
      }
      
      code += `  })();\n\n`;
    }
    
    code += `  return (\n`;
    code += `    <div style={{ position: 'relative', width: '100%', height: '100%' }}>\n`;
    
    // Add elements for each animation
    for (let i = 0; i < animations.length; i++) {
      code += `      <div\n`;
      code += `        key="layer${i}"\n`;
      code += `        style={{\n`;
      code += `          position: 'absolute',\n`;
      code += `          left: layer${i}Props.x || 0,\n`;
      code += `          top: layer${i}Props.y || 0,\n`;
      code += `          transform: [\n`;
      code += `            layer${i}Props.scaleX !== undefined && layer${i}Props.scaleY !== undefined\n`;
      code += `              ? \`scale(\${layer${i}Props.scaleX}, \${layer${i}Props.scaleY})\`\n`;
      code += `              : '',\n`;
      code += `            layer${i}Props.rotation !== undefined\n`;
      code += `              ? \`rotate(\${layer${i}Props.rotation}deg)\`\n`;
      code += `              : '',\n`;
      code += `          ].filter(Boolean).join(' '),\n`;
      code += `          opacity: layer${i}Props.opacity !== undefined ? layer${i}Props.opacity : 1,\n`;
      code += `        }}\n`;
      code += `      >\n`;
      code += `        {/* Layer ${i} content */}\n`;
      code += `        <div>Layer {i}</div>\n`;
      code += `      </div>\n`;
    }
    
    code += `    </div>\n`;
    code += `  );\n`;
    code += `};\n`;
    
    return code;
  }

  /**
   * Validates a Lottie JSON file
   */
  static validateLottieJson(json: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check required fields
    if (typeof json.fr !== 'number') {
      errors.push('Missing or invalid frame rate (fr)');
    }
    
    if (typeof json.ip !== 'number') {
      errors.push('Missing or invalid in point (ip)');
    }
    
    if (typeof json.op !== 'number') {
      errors.push('Missing or invalid out point (op)');
    }
    
    if (!Array.isArray(json.layers)) {
      errors.push('Missing or invalid layers array');
    }
    
    if (typeof json.w !== 'number' || typeof json.h !== 'number') {
      errors.push('Missing or invalid dimensions (w, h)');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
}